import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2025-07-30.basil',
});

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

    // Get user data from our database
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('id, name, email')
      .eq('id', user.id)
      .single();

    if (userError || !userData) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Check if user already has a Stripe account
    const { data: existingAccount } = await supabase
      .from('stripe_accounts')
      .select('stripe_account_id, account_status')
      .eq('user_id', user.id)
      .single();

    if (existingAccount) {
      // If account exists and is active, return the existing onboarding link
      if (existingAccount.account_status === 'active') {
        return NextResponse.json({
          account_id: existingAccount.stripe_account_id,
          onboarding_url: null,
          message: 'Account already connected'
        });
      }

      // If account exists but is pending, create new onboarding link
      const accountLinks = await stripe.accountLinks.create({
        account: existingAccount.stripe_account_id,
        refresh_url: `${process.env.NEXT_PUBLIC_BASE_URL}/settings/payment-methods`,
        return_url: `${process.env.NEXT_PUBLIC_BASE_URL}/settings/payment-methods`,
        type: 'account_onboarding',
      });

      return NextResponse.json({
        account_id: existingAccount.stripe_account_id,
        onboarding_url: accountLinks.url,
        message: 'Onboarding link created'
      });
    }

    // Create new Stripe Connect account
    const account = await stripe.accounts.create({
      type: 'express',
      country: 'US',
      email: userData.email,
      capabilities: {
        card_payments: { requested: true },
        transfers: { requested: true },
      },
      business_type: 'individual',
      business_profile: {
        url: process.env.NEXT_PUBLIC_BASE_URL,
        mcc: '5817', // Eating places, restaurants
      },
    });

    // Store the account in our database
    const { error: insertError } = await supabase
      .from('stripe_accounts')
      .insert({
        user_id: user.id,
        stripe_account_id: account.id,
        account_status: 'pending',
        charges_enabled: account.charges_enabled,
        payouts_enabled: account.payouts_enabled,
        requirements_completed: account.requirements?.disabled_reason === null,
      });

    if (insertError) {
      console.error('Error storing Stripe account:', insertError);
      return NextResponse.json(
        { error: 'Failed to store account' },
        { status: 500 }
      );
    }

    // Create onboarding link
    const accountLinks = await stripe.accountLinks.create({
      account: account.id,
      refresh_url: `${process.env.NEXT_PUBLIC_BASE_URL}/settings/payment-methods`,
      return_url: `${process.env.NEXT_PUBLIC_BASE_URL}/settings/payment-methods`,
      type: 'account_onboarding',
    });

    return NextResponse.json({
      account_id: account.id,
      onboarding_url: accountLinks.url,
      message: 'Account created and onboarding link generated'
    });

  } catch (error: any) {
    console.error('Error creating Stripe account:', error);
    return NextResponse.json(
      { error: 'Failed to create account', details: error.message },
      { status: 500 }
    );
  }
}
