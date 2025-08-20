import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { stripe, formatAmountToCents } from '@/lib/stripe';

export async function POST(request: NextRequest) {
  try {
    // Get the authenticated user (host)
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Parse request body
    const { amountCents, billId } = await request.json();

    if (!amountCents || amountCents <= 0) {
      return NextResponse.json(
        { error: 'Valid amountCents is required' },
        { status: 400 }
      );
    }

    // Verify the user is the host of this bill
    if (billId) {
      const { data: bill, error: billError } = await supabase
        .from('bills')
        .select('id, host_id')
        .eq('id', billId)
        .single();

      if (billError || !bill) {
        return NextResponse.json(
          { error: 'Bill not found' },
          { status: 404 }
        );
      }

      if (bill.host_id !== user.id) {
        return NextResponse.json(
          { error: 'Only the bill host can receive payouts' },
          { status: 403 }
        );
      }
    }

    // Get user details
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('email, name')
      .eq('id', user.id)
      .single();

    if (userError || !userData) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // For now, simulate instant payout (no real debit card integration yet)
    // In a real implementation, this would create a Stripe transfer or payout
    
    // Create a mock payout record
    const mockPayoutId = `payout_${Date.now()}`;
    
    // Store payout record in database
    await supabase
      .from('webhook_events')
      .insert({
        event_type: 'payout.created',
        payload: {
          payout_id: mockPayoutId,
          user_id: user.id,
          amount: amountCents,
          currency: 'usd',
          status: 'paid',
          type: 'instant',
          bill_id: billId || null,
        },
        status: 'processed',
      });

    // Log the payout event
    console.log(`Instant payout created: ${mockPayoutId} for ${userData.name} - $${formatAmountToCents(amountCents)}`);

    return NextResponse.json({
      success: true,
      payout_id: mockPayoutId,
      amount: amountCents,
      currency: 'usd',
      status: 'paid',
      type: 'instant',
      message: 'Instant payout processed successfully',
    });

  } catch (error: any) {
    console.error('Instant payout error:', error);
    return NextResponse.json(
      { 
        error: 'Failed to process instant payout', 
        details: error.message 
      },
      { status: 500 }
    );
  }
}
