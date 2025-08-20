import Stripe from 'stripe';

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('STRIPE_SECRET_KEY is not set in environment variables');
}

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2025-07-30.basil',
});

export const STRIPE_WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET;

// Helper function to get or create a Stripe customer
export async function getOrCreateCustomer(email: string): Promise<string> {
  try {
    // First, try to find existing customer
    const existingCustomers = await stripe.customers.list({
      email,
      limit: 1,
    });

    if (existingCustomers.data.length > 0) {
      return existingCustomers.data[0].id;
    }

    // Create new customer if none exists
    const customer = await stripe.customers.create({
      email,
      metadata: {
        source: 'splitpay_app',
      },
    });

    return customer.id;
  } catch (error) {
    console.error('Error getting/creating Stripe customer:', error);
    throw new Error('Failed to get or create customer');
  }
}

// Helper function to format amount to cents
export function formatAmountToCents(amount: number): number {
  return Math.round(amount * 100);
}

// Helper function to format amount from cents
export function formatAmountFromCents(amountCents: number): number {
  return amountCents / 100;
}
