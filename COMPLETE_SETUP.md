# 🚀 SplitPay Complete Setup Guide

## Overview
Your SplitPay application now includes:
- ✅ **Supabase** - Database, authentication, real-time features
- ✅ **Plaid** - Bank account connections and verification
- ✅ **Stripe** - Payment processing, host payouts, and Connect accounts
- ✅ **Next.js** - Full-stack application with TypeScript
- ✅ **Tailwind** - Modern UI with custom design system

## 📋 Quick Setup Checklist

### 1. Environment Variables
Create a `.env.local` file in your project root:

```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Plaid Configuration (Optional - for bank connections)
PLAID_CLIENT_ID=your_plaid_client_id
PLAID_SECRET=your_plaid_sandbox_secret
PLAID_ENV=sandbox

# Stripe Configuration (Required - for payments)
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key_here
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret_here

# Application Configuration
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

### 2. Database Setup
Run these SQL migrations in your Supabase dashboard (SQL Editor):

```sql
-- 1. Copy and run: supabase/migrations/001_initial_schema.sql
-- 2. Copy and run: supabase/migrations/002_add_plaid_items.sql  
-- 3. Copy and run: supabase/migrations/003_add_stripe_tables.sql
```

### 3. Test Your Configuration
```bash
# Test all integrations
npm run test:stripe    # Test Stripe setup
npm run test:plaid     # Test Plaid setup

# Seed sample data
npm run seed          # Populate database with test data

# Start development server
npm run dev           # App runs on http://localhost:3000
```

## 🔧 Service Setup Guides

### Supabase Setup
1. Go to [supabase.com](https://supabase.com) → Create project
2. **Database** → SQL Editor → Run migrations (3 files)
3. **Settings** → API → Copy URL and keys
4. **Authentication** → Enable email provider

### Plaid Setup (Optional)
1. Go to [plaid.com](https://plaid.com) → Create developer account
2. **Team Settings** → Keys → Copy Client ID and Secret
3. **Webhooks** → Add endpoint (if needed)

### Stripe Setup (Required)
1. Go to [stripe.com](https://stripe.com) → Create account
2. **Developers** → API keys → Copy Secret key
3. **Developers** → Webhooks → Add endpoint:
   - URL: `https://your-domain.com/api/webhooks/stripe`
   - Events: `payment_intent.*`, `setup_intent.*`, `account.*`, `transfer.*`
   - Copy signing secret

## 🎯 API Endpoints

### Authentication & Users
- `POST /auth` - Email/password authentication
- `GET /api/user/bank-status` - Check user's bank connection status

### Plaid Integration
- `POST /api/plaid/link_token` - Create Plaid Link token
- `POST /api/plaid/exchange_public_token` - Exchange public token for access token

### Stripe Integration
- `POST /api/host/connect-account` - Host Stripe Connect onboarding
- `POST /api/stripe/setup-intent` - Save guest payment methods
- `POST /api/charges/create` - Charge guests for bill shares
- `POST /api/payouts/instant` - Instant payout to host
- `POST /api/webhooks/stripe` - Handle Stripe webhook events

## 🧪 Testing Guide

### Test Cards (Stripe)
- **Success**: `4242424242424242`
- **Decline**: `4000000000000002`
- **3D Secure**: `4000002500003155`
- **Insufficient funds**: `4000000000009995`

### Test Flow
1. **Sign up** → `/auth` → Create account
2. **Host onboarding** → Connect Stripe account
3. **Guest setup** → Save payment method
4. **Create bill** → Split among friends
5. **Process payments** → Charge guests, payout host
6. **Check status** → View payment status page

## 📊 Database Schema

### Core Tables
- `users` - User accounts with Stripe customer IDs
- `groups` - Friend groups for splitting bills
- `bills` - Bill details and split information
- `payments` - Individual payment records

### Plaid Integration
- `plaid_items` - Bank account connections (server-side)
- `payment_methods` - User payment methods

### Stripe Integration
- `stripe_accounts` - Host Connect accounts
- `stripe_payment_methods` - Guest saved payment methods
- `stripe_payment_intents` - Payment processing records
- `stripe_payouts` - Host payout records
- `webhook_events` - All webhook events logged

## 🔐 Security Features

### Data Protection
- **Server-side storage** - Sensitive tokens never exposed to client
- **Database encryption** - All sensitive data encrypted
- **User authentication** - All endpoints require valid session
- **Webhook verification** - Cryptographic signature validation

### Access Control
- **Host authorization** - Only bill hosts can create payouts
- **User isolation** - Users can only access their own data
- **Role-based access** - Different permissions for hosts vs guests

## 🚀 Production Deployment

### Pre-deployment Checklist
- [ ] All environment variables set
- [ ] Database migrations applied
- [ ] Stripe webhook endpoint configured
- [ ] SSL certificate installed
- [ ] Payment flow tested end-to-end
- [ ] Webhook events tested

### Environment Variables (Production)
```bash
# Update for production
PLAID_ENV=production                    # Change from sandbox
STRIPE_SECRET_KEY=sk_live_...          # Use live keys
NEXT_PUBLIC_BASE_URL=https://your-domain.com
```

## 🛠️ Development Commands

```bash
# Development
npm run dev              # Start dev server
npm run build           # Build for production
npm run start           # Start production server

# Testing
npm run test:stripe     # Test Stripe integration
npm run test:plaid      # Test Plaid integration
npm run seed           # Seed database with sample data

# Database
npm run seed           # Populate with test data
```

## 📱 Application Features

### User Flow
1. **Authentication** - Email/password signup and signin
2. **Onboarding** - Connect bank accounts (Plaid) and payment methods
3. **Group Creation** - Join or create groups with friends
4. **Bill Splitting** - Import bills, set shares, process payments
5. **Payment Processing** - Automatic charges and host payouts
6. **Status Tracking** - Real-time payment status updates

### Host Features
- Stripe Connect Express account onboarding
- Instant payouts after successful guest payments
- Real-time payment status tracking
- Automatic webhook event processing

### Guest Features
- Secure payment method storage
- Automatic payment processing
- Bank account connections via Plaid
- Payment history and status

## 🎉 You're Ready!

Your SplitPay application is now fully configured with:
- **Complete payment processing** via Stripe
- **Bank account connections** via Plaid  
- **Real-time authentication** via Supabase
- **Production-ready security** measures
- **Comprehensive webhook handling**

Start your development server and begin testing the complete payment flow! 🚀

## 📞 Support

If you encounter any issues:
1. Check the test scripts output
2. Verify all environment variables are set
3. Ensure database migrations are applied
4. Test webhook endpoints with ngrok for local development
5. Check Stripe/Plaid dashboard for API errors
