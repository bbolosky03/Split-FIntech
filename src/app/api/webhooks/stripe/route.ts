import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { stripe, STRIPE_WEBHOOK_SECRET } from '@/lib/stripe';
import Stripe from 'stripe';

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const signature = request.headers.get('stripe-signature');

    if (!signature || !STRIPE_WEBHOOK_SECRET) {
      return NextResponse.json(
        { error: 'Missing signature or webhook secret' },
        { status: 400 }
      );
    }

    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(body, signature, STRIPE_WEBHOOK_SECRET);
    } catch (err: any) {
      console.error('Webhook signature verification failed:', err.message);
      return NextResponse.json(
        { error: 'Invalid signature' },
        { status: 400 }
      );
    }

    const supabase = createClient();

    // Log the webhook event
    const { data: webhookEvent } = await supabase
      .from('webhook_events')
      .insert({
        event_type: event.type,
        payload: event.data,
        status: 'pending',
      })
      .select()
      .single();

    if (!webhookEvent) {
      throw new Error('Failed to log webhook event');
    }

    // Handle different event types
    try {
      switch (event.type) {
        case 'payment_intent.succeeded':
          await handlePaymentIntentSucceeded(event.data.object as Stripe.PaymentIntent, supabase);
          break;

        case 'payment_intent.payment_failed':
          await handlePaymentIntentFailed(event.data.object as Stripe.PaymentIntent, supabase);
          break;

        case 'setup_intent.succeeded':
          await handleSetupIntentSucceeded(event.data.object as Stripe.SetupIntent, supabase);
          break;

        default:
          console.log(`Unhandled event type: ${event.type}`);
      }

      // Mark webhook as processed
      await supabase
        .from('webhook_events')
        .update({ 
          status: 'processed',
          processed_at: new Date().toISOString()
        })
        .eq('id', webhookEvent.id);

    } catch (error: any) {
      console.error('Error processing webhook event:', error);
      
      // Mark webhook as failed
      await supabase
        .from('webhook_events')
        .update({ 
          status: 'failed',
          error_message: error.message
        })
        .eq('id', webhookEvent.id);

      return NextResponse.json(
        { error: 'Webhook processing failed' },
        { status: 500 }
      );
    }

    return NextResponse.json({ received: true });

  } catch (error: any) {
    console.error('Webhook error:', error);
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    );
  }
}

async function handlePaymentIntentSucceeded(
  paymentIntent: Stripe.PaymentIntent, 
  supabase: any
) {
  const { metadata, amount, customer } = paymentIntent;
  
  if (!metadata?.user_id || !metadata?.bill_id) {
    console.log('PaymentIntent missing required metadata');
    return;
  }

  // Update payment status in database
  await supabase
    .from('payments')
    .update({ 
      status: 'paid',
      processed_at: new Date().toISOString()
    })
    .eq('user_id', metadata.user_id)
    .eq('bill_id', metadata.bill_id);

  console.log(`Payment succeeded for user ${metadata.user_id}, bill ${metadata.bill_id}`);
}

async function handlePaymentIntentFailed(
  paymentIntent: Stripe.PaymentIntent, 
  supabase: any
) {
  const { metadata, last_payment_error } = paymentIntent;
  
  if (!metadata?.user_id || !metadata?.bill_id) {
    console.log('PaymentIntent missing required metadata');
    return;
  }

  // Update payment status in database
  await supabase
    .from('payments')
    .update({ 
      status: 'failed',
      processed_at: new Date().toISOString(),
      reference: last_payment_error?.message || 'Payment failed'
    })
    .eq('user_id', metadata.user_id)
    .eq('bill_id', metadata.bill_id);

  console.log(`Payment failed for user ${metadata.user_id}, bill ${metadata.bill_id}`);
}

async function handleSetupIntentSucceeded(
  setupIntent: Stripe.SetupIntent, 
  supabase: any
) {
  const { metadata, payment_method } = setupIntent;
  
  if (!metadata?.user_id || !payment_method) {
    console.log('SetupIntent missing required metadata or payment method');
    return;
  }

  // Get the payment method details to extract card information
  let lastFour = null;
  try {
    const paymentMethodDetails = await stripe.paymentMethods.retrieve(payment_method as string);
    if (paymentMethodDetails.type === 'card' && paymentMethodDetails.card) {
      lastFour = paymentMethodDetails.card.last4;
    }
  } catch (error) {
    console.error('Error retrieving payment method details:', error);
  }

  // Store the payment method in our database
  await supabase
    .from('payment_methods')
    .insert({
      user_id: metadata.user_id,
      type: 'card',
      provider: 'stripe',
      last_four: lastFour,
      is_default: false,
      is_active: true,
      metadata: {
        stripe_payment_method_id: payment_method,
        stripe_customer_id: setupIntent.customer,
      },
    });

  console.log(`Payment method saved for user ${metadata.user_id}`);
}
