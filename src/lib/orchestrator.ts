import { createClient } from '@/lib/supabase/server';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2025-07-30.basil',
});

interface PaymentResult {
  userId: string;
  amount: number;
  status: 'paid' | 'pending' | 'failed';
  method: 'card' | 'bank' | 'wallet';
  ref?: string;
  error?: string;
}

interface OrchestratorResult {
  payments: PaymentResult[];
  hostPayout?: {
    payout_id: string;
    amount: number;
    status: string;
  };
  totalPaid: number;
  totalPending: number;
  totalFailed: number;
}

export async function orchestratePayments(
  billId: string, 
  hostUserId: string
): Promise<OrchestratorResult> {
  const supabase = createClient();
  
  try {
    // Get bill details
    const { data: bill, error: billError } = await supabase
      .from('bills')
      .select('id, total, title, host_id, group_id')
      .eq('id', billId)
      .single();

    if (billError || !bill) {
      throw new Error('Bill not found');
    }

    // Get group members with user details
    const { data: groupMembers, error: membersError } = await supabase
      .from('group_members')
      .select(`
        user_id,
        users(
          id,
          name,
          email,
          autopay,
          autopay_limit,
          default_method,
          stripe_customer_id
        )
      `)
      .eq('group_id', bill.group_id);

    if (membersError || !groupMembers) {
      throw new Error('Failed to get group members');
    }

    // Calculate equal shares for now
    // In a real app, this would come from the bill splitting logic
    const participants = groupMembers.filter(m => m.user_id !== hostUserId);
    const shareAmount = participants.length > 0 ? bill.total / (participants.length + 1) : 0; // +1 for host
    
    // Create shares map with equal distribution
    const sharesMap: Record<string, number> = {};
    participants.forEach(member => {
      sharesMap[member.user_id] = shareAmount;
    });

    const payments: PaymentResult[] = [];

    // Process each participant (excluding host)
    for (const member of participants) {
      const user = Array.isArray(member.users) ? member.users[0] : member.users;
      if (!user || user.id === hostUserId) continue; // Skip host or invalid user

      const amount = sharesMap[user.id] || 0;
      if (amount <= 0) continue; // Skip if no amount to charge

      try {
        const paymentResult = await processParticipantPayment(user, amount, billId);
        payments.push(paymentResult);

        // Store payment record in database
        await supabase
          .from('payments')
          .insert({
            user_id: user.id,
            bill_id: billId,
            amount,
            status: paymentResult.status,
            method: paymentResult.method,
            ref: paymentResult.ref,
          });

      } catch (error: any) {
        console.error(`Error processing payment for user ${user.id}:`, error);
        payments.push({
          userId: user.id,
          amount,
          status: 'failed',
          method: user.default_method || 'card',
          error: error.message,
        });

        // Store failed payment record
        await supabase
          .from('payments')
          .insert({
            user_id: user.id,
            bill_id: billId,
            amount,
            status: 'failed',
            method: user.default_method || 'card',
            ref: null,
          });
      }
    }

    // Calculate totals
    const totalPaid = payments
      .filter(p => p.status === 'paid')
      .reduce((sum, p) => sum + p.amount, 0);
    
    const totalPending = payments
      .filter(p => p.status === 'pending')
      .reduce((sum, p) => sum + p.amount, 0);
    
    const totalFailed = payments
      .filter(p => p.status === 'failed')
      .reduce((sum, p) => sum + p.amount, 0);

    let hostPayout;

    // If any payments succeeded, create instant payout to host
    if (totalPaid > 0) {
      try {
        hostPayout = await createHostPayout(billId, hostUserId, totalPaid, bill.title);
      } catch (error: any) {
        console.error('Error creating host payout:', error);
      }
    }

    return {
      payments,
      hostPayout,
      totalPaid,
      totalPending,
      totalFailed,
    };

  } catch (error: any) {
    console.error('Orchestrator error:', error);
    throw error;
  }
}

async function processParticipantPayment(
  user: any, 
  amount: number, 
  billId: string
): Promise<PaymentResult> {
  const { id: userId, autopay, autopay_limit, default_method, stripe_customer_id } = user;

  // Check autopay settings
  if (!autopay || amount > autopay_limit) {
    // Create wallet request for manual payment
    return {
      userId,
      amount,
      status: 'pending',
      method: 'wallet',
      ref: `walletRequest://venmo?amount=${amount}&user=${userId}&bill=${billId}`,
    };
  }

  // Process based on payment method
  if (default_method === 'card') {
    return await processCardPayment(user, amount, billId);
  } else if (default_method === 'bank') {
    // ACH processing - mark as pending for now
    return {
      userId,
      amount,
      status: 'pending',
      method: 'bank',
      ref: `ach_pending_${userId}_${Date.now()}`,
    };
  } else {
    // Default to wallet request
    return {
      userId,
      amount,
      status: 'pending',
      method: 'wallet',
      ref: `walletRequest://venmo?amount=${amount}&user=${userId}&bill=${billId}`,
    };
  }
}

async function processCardPayment(
  user: any, 
  amount: number, 
  billId: string
): Promise<PaymentResult> {
  const supabase = createClient();
  
  try {
    // Get user's saved payment method
    const { data: paymentMethods, error: pmError } = await supabase
      .from('stripe_payment_methods')
      .select('stripe_payment_method_id, card_brand, card_last4')
      .eq('user_id', user.id)
      .eq('is_active', true)
      .eq('is_default', true)
      .limit(1);

    if (pmError || !paymentMethods || paymentMethods.length === 0) {
      // No saved payment method, request wallet payment
      return {
        userId: user.id,
        amount,
        status: 'pending',
        method: 'wallet',
        ref: `walletRequest://venmo?amount=${amount}&user=${user.id}&bill=${billId}&reason=no_card`,
      };
    }

    const paymentMethod = paymentMethods[0];

    // Create payment intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Convert to cents
      currency: 'usd',
      customer: user.stripe_customer_id,
      payment_method: paymentMethod.stripe_payment_method_id,
      confirmation_method: 'automatic',
      confirm: true,
      off_session: true, // Charge without user interaction
      description: `SplitPay charge for ${user.name}`,
      metadata: {
        user_id: user.id,
        bill_id: billId,
      },
    });

    // Store payment intent in database
    await supabase
      .from('stripe_payment_intents')
      .insert({
        payment_id: null, // Will be updated when payment record is created
        stripe_payment_intent_id: paymentIntent.id,
        amount: Math.round(amount * 100),
        currency: 'usd',
        status: paymentIntent.status,
        client_secret: paymentIntent.client_secret,
        payment_method_id: paymentMethod.stripe_payment_method_id,
      });

    // Determine status based on payment intent result
    if (paymentIntent.status === 'succeeded') {
      return {
        userId: user.id,
        amount,
        status: 'paid',
        method: 'card',
        ref: paymentIntent.id,
      };
    } else if (paymentIntent.status === 'requires_action') {
      return {
        userId: user.id,
        amount,
        status: 'pending',
        method: 'card',
        ref: paymentIntent.client_secret || undefined, // Client can handle 3D Secure
      };
    } else {
      return {
        userId: user.id,
        amount,
        status: 'failed',
        method: 'card',
        error: 'Payment failed',
      };
    }

  } catch (error: any) {
    console.error('Card payment error:', error);
    
    // If card fails, fall back to wallet request
    return {
      userId: user.id,
      amount,
      status: 'pending',
      method: 'wallet',
      ref: `walletRequest://venmo?amount=${amount}&user=${user.id}&bill=${billId}&reason=card_failed`,
      error: error.message,
    };
  }
}

async function createHostPayout(
  billId: string, 
  hostUserId: string, 
  amount: number, 
  billTitle: string
): Promise<{ payout_id: string; amount: number; status: string }> {
  const supabase = createClient();

  // Get host's Stripe account
  const { data: stripeAccount, error: accountError } = await supabase
    .from('stripe_accounts')
    .select('stripe_account_id, account_status, payouts_enabled')
    .eq('user_id', hostUserId)
    .eq('account_status', 'active')
    .single();

  if (accountError || !stripeAccount) {
    throw new Error('Host does not have an active Stripe account');
  }

  if (!stripeAccount.payouts_enabled) {
    throw new Error('Host payouts not enabled');
  }

  // Create transfer to host's account
  const transfer = await stripe.transfers.create({
    amount: Math.round(amount * 100), // Convert to cents
    currency: 'usd',
    destination: stripeAccount.stripe_account_id,
    description: `SplitPay payout for ${billTitle}`,
    metadata: {
      bill_id: billId,
      host_id: hostUserId,
    },
  });

  // Store payout record
  await supabase
    .from('stripe_payouts')
    .insert({
      bill_id: billId,
      stripe_payout_id: transfer.id,
      amount: Math.round(amount * 100),
      currency: 'usd',
      status: 'pending',
      arrival_date: null,
    });

  return {
    payout_id: transfer.id,
    amount,
    status: 'pending',
  };
}
