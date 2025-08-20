import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { stripe, getOrCreateCustomer, formatAmountToCents } from '@/lib/stripe';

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
    const { billId, items } = await request.json();

    if (!billId || !items || !Array.isArray(items)) {
      return NextResponse.json(
        { error: 'billId and items array are required' },
        { status: 400 }
      );
    }

    // Verify the user is the host of this bill
    const { data: bill, error: billError } = await supabase
      .from('bills')
      .select('id, host_id, total, title')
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
        { error: 'Only the bill host can create charges' },
        { status: 403 }
      );
    }

    const results = [];

    // Process each charge item
    for (const item of items) {
      const { userId, amountCents, paymentMethodId } = item;

      if (!userId || !amountCents || !paymentMethodId) {
        results.push({
          userId,
          intentId: null,
          status: 'failed',
          error: 'Missing required fields',
        });
        continue;
      }

      try {
        // Get user details
        const { data: userData, error: userError } = await supabase
          .from('users')
          .select('email, name')
          .eq('id', userId)
          .single();

        if (userError || !userData) {
          results.push({
            userId,
            intentId: null,
            status: 'failed',
            error: 'User not found',
          });
          continue;
        }

        // Get or create Stripe customer
        const customerId = await getOrCreateCustomer(userData.email);

        // Create PaymentIntent
        const paymentIntent = await stripe.paymentIntents.create({
          amount: amountCents,
          currency: 'usd',
          customer: customerId,
          payment_method: paymentMethodId,
          confirmation_method: 'automatic',
          confirm: true,
          off_session: true, // Charge without user interaction
          description: `SplitPay charge for ${userData.name} - ${bill.title}`,
          metadata: {
            user_id: userId,
            bill_id: billId,
            host_id: user.id,
          },
        });

        // Store payment intent in database
        await supabase
          .from('webhook_events')
          .insert({
            event_type: 'payment_intent.created',
            payload: {
              payment_intent_id: paymentIntent.id,
              customer_id: customerId,
              user_id: userId,
              bill_id: billId,
              amount: amountCents,
              status: paymentIntent.status,
            },
            status: 'processed',
          });

        results.push({
          userId,
          intentId: paymentIntent.id,
          status: paymentIntent.status,
          amount: amountCents,
        });

      } catch (error: any) {
        console.error(`Error creating charge for user ${userId}:`, error);
        results.push({
          userId,
          intentId: null,
          status: 'failed',
          error: error.message,
        });
      }
    }

    // Update bill status
    await supabase
      .from('bills')
      .update({ 
        status: 'processing',
        updated_at: new Date().toISOString()
      })
      .eq('id', billId);

    return NextResponse.json({
      success: true,
      bill_id: billId,
      results,
      summary: {
        total_items: items.length,
        successful: results.filter(r => r.status === 'succeeded').length,
        pending: results.filter(r => r.status === 'requires_action').length,
        failed: results.filter(r => r.status === 'failed').length,
      },
    });

  } catch (error: any) {
    console.error('Charge creation error:', error);
    return NextResponse.json(
      { 
        error: 'Failed to create charges', 
        details: error.message 
      },
      { status: 500 }
    );
  }
}
