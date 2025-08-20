# Supabase Setup Guide

## 1. Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign up/login
2. Create a new project
3. Wait for the project to be ready

## 2. Get Your Project Credentials

1. Go to your project dashboard
2. Navigate to Settings > API
3. Copy the following values:
   - Project URL
   - anon/public key
   - service_role key (keep this secret!)

## 3. Set Environment Variables

Create a `.env.local` file in your project root with:

```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Plaid Configuration (for bank connections)
PLAID_CLIENT_ID=your_plaid_client_id
PLAID_SECRET=your_plaid_sandbox_secret
PLAID_ENV=sandbox

# Stripe Configuration (for payments and payouts)
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret

NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

## 4. Set up Plaid (Optional - for bank connections)

1. Go to [plaid.com](https://plaid.com) and create a developer account
2. Create a new application
3. Get your Client ID and Sandbox Secret from the dashboard
4. Add them to your `.env.local` file

## 4.5. Set up Stripe (Required - for payments and payouts)

1. Go to [stripe.com](https://stripe.com) and create a developer account
2. Get your Secret Key from the dashboard
3. Create a webhook endpoint pointing to `/api/webhooks/stripe`
4. Get the webhook signing secret
5. Add both to your `.env.local` file

## 5. Run Database Migrations

1. Go to your Supabase project dashboard
2. Navigate to SQL Editor
3. Copy and run the contents of `supabase/migrations/001_initial_schema.sql`
4. Copy and run the contents of `supabase/migrations/002_add_plaid_items.sql`
5. Copy and run the contents of `supabase/migrations/003_add_stripe_tables.sql`

## 6. Seed the Database

After setting up your environment variables, run:

```bash
npm run seed
```

This will create sample data including:
- 3 users (alice@example.com, bob@example.com, charlie@example.com)
- Sample payment methods
- A demo group with members
- A sample bill with items
- Sample payments and webhook events

## 7. Test Authentication

1. Start your development server: `npm run dev`
2. Navigate to `/auth`
3. Try signing up with a new email
4. Check your email for confirmation
5. Sign in and test the flow

## Database Schema Overview

The application uses the following tables:

- **users**: User accounts and preferences
- **payment_methods**: Stored payment methods (cards, bank accounts, wallets)
- **groups**: Bill splitting groups
- **group_members**: Group membership and roles
- **bills**: Bills to be split
- **bill_items**: Individual items on bills
- **payments**: Payment records and status
- **webhook_events**: External webhook processing

## Security Notes

- The `SUPABASE_SERVICE_ROLE_KEY` should never be exposed to the client
- Row Level Security (RLS) policies should be configured for production
- Consider enabling email confirmations for production use
- Set up proper CORS policies in your Supabase project settings
