import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { Configuration, PlaidApi, PlaidEnvironments, ItemPublicTokenExchangeRequest } from 'plaid';

// Initialize Plaid client
const configuration = new Configuration({
  basePath: process.env.PLAID_ENV === 'sandbox' ? PlaidEnvironments.sandbox : PlaidEnvironments.development,
  baseOptions: {
    headers: {
      'PLAID-CLIENT-ID': process.env.PLAID_CLIENT_ID!,
      'PLAID-SECRET': process.env.PLAID_SECRET!,
    },
  },
});

const plaidClient = new PlaidApi(configuration);

export async function POST(request: NextRequest) {
  try {
    // Get the authenticated user
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Parse request body
    const { public_token, metadata } = await request.json();

    if (!public_token) {
      return NextResponse.json(
        { error: 'Missing public_token' },
        { status: 400 }
      );
    }

    // Exchange public token for access token
    const exchangeRequest: ItemPublicTokenExchangeRequest = {
      public_token,
    };

    const exchangeResponse = await plaidClient.itemPublicTokenExchange(exchangeRequest);
    const { access_token, item_id } = exchangeResponse.data;

    // Get institution information if available
    let institutionName = 'Unknown Bank';
    let institutionId = null;

    if (metadata?.institution) {
      institutionName = metadata.institution.name || 'Unknown Bank';
      institutionId = metadata.institution.institution_id;
    }

    // Store the access token and item_id securely in our database
    const { error: insertError } = await supabase
      .from('plaid_items')
      .insert({
        user_id: user.id,
        item_id,
        access_token,
        institution_id: institutionId,
        institution_name: institutionName,
        status: 'active'
      });

    if (insertError) {
      console.error('Error storing Plaid item:', insertError);
      return NextResponse.json(
        { error: 'Failed to store bank connection' },
        { status: 500 }
      );
    }

    // Create a payment method entry for the user
    const { error: paymentMethodError } = await supabase
      .from('payment_methods')
      .insert({
        user_id: user.id,
        type: 'bank',
        provider: 'plaid',
        last_four: null, // We'll get this from account info later
        is_default: false,
        is_active: true,
        metadata: {
          item_id,
          institution_id: institutionId,
          institution_name: institutionName
        }
      });

    if (paymentMethodError) {
      console.error('Error creating payment method:', paymentMethodError);
      // Don't return error here as the main connection succeeded
    }

    return NextResponse.json({
      success: true,
      institution_name: institutionName,
      message: 'Bank account connected successfully'
    });

  } catch (error: any) {
    console.error('Error exchanging public token:', error);
    return NextResponse.json(
      { error: 'Failed to connect bank account', details: error.message },
      { status: 500 }
    );
  }
}
