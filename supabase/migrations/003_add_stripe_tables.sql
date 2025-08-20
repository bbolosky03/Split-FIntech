-- Add Stripe-related tables for host accounts and payment processing

-- Add stripe_customer_id to users table
ALTER TABLE users ADD COLUMN IF NOT EXISTS stripe_customer_id TEXT UNIQUE;

-- Create stripe_accounts table for host onboarding
CREATE TABLE stripe_accounts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  stripe_account_id TEXT NOT NULL UNIQUE,
  account_status TEXT NOT NULL DEFAULT 'pending' CHECK (account_status IN ('pending', 'active', 'restricted', 'disabled')),
  charges_enabled BOOLEAN DEFAULT false,
  payouts_enabled BOOLEAN DEFAULT false,
  requirements_completed BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create stripe_payment_methods table for guest cards
CREATE TABLE stripe_payment_methods (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  stripe_payment_method_id TEXT NOT NULL UNIQUE,
  type TEXT NOT NULL CHECK (type IN ('card', 'bank_account')),
  card_brand TEXT,
  card_last4 TEXT,
  card_exp_month INTEGER,
  card_exp_year INTEGER,
  bank_name TEXT,
  bank_last4 TEXT,
  is_default BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create stripe_payment_intents table for tracking charges
CREATE TABLE stripe_payment_intents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  payment_id UUID NOT NULL REFERENCES payments(id) ON DELETE CASCADE,
  stripe_payment_intent_id TEXT NOT NULL UNIQUE,
  amount INTEGER NOT NULL, -- Amount in cents
  currency TEXT NOT NULL DEFAULT 'usd',
  status TEXT NOT NULL DEFAULT 'requires_payment_method' CHECK (status IN ('requires_payment_method', 'requires_confirmation', 'requires_action', 'processing', 'requires_capture', 'canceled', 'succeeded')),
  client_secret TEXT,
  payment_method_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create stripe_payouts table for host payouts
CREATE TABLE stripe_payouts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  bill_id UUID NOT NULL REFERENCES bills(id) ON DELETE CASCADE,
  stripe_payout_id TEXT NOT NULL UNIQUE,
  amount INTEGER NOT NULL, -- Amount in cents
  currency TEXT NOT NULL DEFAULT 'usd',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_transit', 'canceled', 'failed', 'paid')),
  arrival_date TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_stripe_accounts_user_id ON stripe_accounts(user_id);
CREATE INDEX idx_stripe_accounts_stripe_account_id ON stripe_accounts(stripe_account_id);
CREATE INDEX idx_stripe_payment_methods_user_id ON stripe_payment_methods(user_id);
CREATE INDEX idx_stripe_payment_methods_stripe_payment_method_id ON stripe_payment_methods(stripe_payment_method_id);
CREATE INDEX idx_stripe_payment_intents_payment_id ON stripe_payment_intents(payment_id);
CREATE INDEX idx_stripe_payment_intents_stripe_payment_intent_id ON stripe_payment_intents(stripe_payment_intent_id);
CREATE INDEX idx_stripe_payouts_bill_id ON stripe_payouts(bill_id);
CREATE INDEX idx_stripe_payouts_stripe_payout_id ON stripe_payouts(stripe_payout_id);

-- Add updated_at triggers
CREATE TRIGGER update_stripe_accounts_updated_at 
  BEFORE UPDATE ON stripe_accounts 
  FOR EACH ROW 
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_stripe_payment_methods_updated_at 
  BEFORE UPDATE ON stripe_payment_methods 
  FOR EACH ROW 
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_stripe_payment_intents_updated_at 
  BEFORE UPDATE ON stripe_payment_intents 
  FOR EACH ROW 
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_stripe_payouts_updated_at 
  BEFORE UPDATE ON stripe_payouts 
  FOR EACH ROW 
  EXECUTE FUNCTION update_updated_at_column();

-- Add helper functions
CREATE OR REPLACE FUNCTION user_has_stripe_account(user_uuid UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 
    FROM stripe_accounts 
    WHERE user_id = user_uuid 
    AND account_status = 'active'
    AND charges_enabled = true
  );
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION get_user_stripe_account_id(user_uuid UUID)
RETURNS TEXT AS $$
BEGIN
  RETURN (
    SELECT stripe_account_id 
    FROM stripe_accounts 
    WHERE user_id = user_uuid 
    AND account_status = 'active'
    LIMIT 1
  );
END;
$$ LANGUAGE plpgsql;
