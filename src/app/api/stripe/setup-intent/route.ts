import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { stripe, getOrCreateCustomer } from '@/lib/stripe';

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
    const { customerEmail } = await request.json();

    if (!customerEmail) {
      return NextResponse.json(
        { error: 'customerEmail is required' },
        { status: 400 }
      );
    }

    // Get or create Stripe customer
    const customerId = await getOrCreateCustomer(customerEmail);

    // Create SetupIntent
    const setupIntent = await stripe.setupIntents.create({
      customer: customerId,
      payment_method_types: ['card'],
      usage: 'off_session', // Allow future off-session payments
      metadata: {
        user_id: user.id,
        email: customerEmail,
      },
    });

    // Store the setup intent in our database for tracking
    await supabase
      .from('webhook_events')
      .insert({
        event_type: 'setup_intent.created',
        payload: {
          setup_intent_id: setupIntent.id,
          customer_id: customerId,
          user_id: user.id,
          status: setupIntent.status,
        },
        status: 'processed',
      });

    return NextResponse.json({
      client_secret: setupIntent.client_secret,
      setup_intent_id: setupIntent.id,
      customer_id: customerId,
    });

  } catch (error: any) {
    console.error('SetupIntent creation error:', error);
    return NextResponse.json(
      { 
        error: 'Failed to create SetupIntent', 
        details: error.message 
      },
      { status: 500 }
    );
  }
}
