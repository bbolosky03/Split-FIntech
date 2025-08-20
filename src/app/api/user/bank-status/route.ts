import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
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

    // Check if user has connected bank accounts
    const { data: plaidItems, error: plaidError } = await supabase
      .from('plaid_items')
      .select('id, institution_name, status, created_at')
      .eq('user_id', user.id)
      .eq('status', 'active');

    if (plaidError) {
      console.error('Error fetching bank status:', plaidError);
      return NextResponse.json(
        { error: 'Failed to fetch bank status' },
        { status: 500 }
      );
    }

    // Check payment methods
    const { data: paymentMethods, error: pmError } = await supabase
      .from('payment_methods')
      .select('id, type, provider, metadata, is_active')
      .eq('user_id', user.id)
      .eq('is_active', true);

    if (pmError) {
      console.error('Error fetching payment methods:', pmError);
      return NextResponse.json(
        { error: 'Failed to fetch payment methods' },
        { status: 500 }
      );
    }

    // Determine connection status
    const hasBankConnection = plaidItems && plaidItems.length > 0;
    const hasCardConnection = paymentMethods?.some(pm => pm.type === 'card') || false;

    return NextResponse.json({
      bank_connected: hasBankConnection,
      card_connected: hasCardConnection,
      connected_banks: plaidItems?.map(item => ({
        institution_name: item.institution_name,
        connected_at: item.created_at
      })) || [],
      payment_methods_count: paymentMethods?.length || 0
    });

  } catch (error: any) {
    console.error('Error checking bank status:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
