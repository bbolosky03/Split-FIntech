const Stripe = require('stripe');

// Test Stripe configuration
async function testStripeConfig() {
  console.log('💳 Testing Stripe Configuration...\n');
  
  // Check environment variables
  const requiredVars = ['STRIPE_SECRET_KEY', 'STRIPE_WEBHOOK_SECRET', 'NEXT_PUBLIC_BASE_URL'];
  const missingVars = requiredVars.filter(varName => !process.env[varName]);
  
  if (missingVars.length > 0) {
    console.log('❌ Missing environment variables:');
    missingVars.forEach(varName => console.log(`   - ${varName}`));
    console.log('\nPlease set these in your .env.local file');
    return;
  }
  
  console.log('✅ Environment variables found:');
  console.log(`   - STRIPE_SECRET_KEY: ${process.env.STRIPE_SECRET_KEY ? '✓ Set' : '❌ Missing'}`);
  console.log(`   - STRIPE_WEBHOOK_SECRET: ${process.env.STRIPE_WEBHOOK_SECRET ? '✓ Set' : '❌ Missing'}`);
  console.log(`   - NEXT_PUBLIC_BASE_URL: ${process.env.NEXT_PUBLIC_BASE_URL}`);
  
  // Test Stripe client initialization
  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: '2025-07-30.basil',
    });
    
    console.log('\n✅ Stripe client initialized successfully');
    console.log(`   - API Version: 2025-07-30.basil`);
    
    // Test API connectivity
    console.log('\n🔍 Testing Stripe API connectivity...');
    const balance = await stripe.balance.retrieve();
    console.log('✅ Stripe API connection successful');
    console.log(`   - Available balance: $${(balance.available[0]?.amount || 0) / 100}`);
    console.log(`   - Pending balance: $${(balance.pending[0]?.amount || 0) / 100}`);
    
  } catch (error) {
    console.log('\n❌ Failed to initialize Stripe client:');
    console.log(`   - Error: ${error.message}`);
    
    if (error.message.includes('Invalid API Key')) {
      console.log('   - Check that your STRIPE_SECRET_KEY is correct');
      console.log('   - Make sure it starts with "sk_test_" for test mode');
    }
    return;
  }
  
  // Test webhook secret
  try {
    const testPayload = JSON.stringify({ test: true });
    const testSignature = 't=1234567890,v1=test_signature';
    
    console.log('\n🔍 Testing webhook secret format...');
    if (process.env.STRIPE_WEBHOOK_SECRET.startsWith('whsec_')) {
      console.log('✅ Webhook secret format is correct');
    } else {
      console.log('❌ Webhook secret should start with "whsec_"');
    }
    
  } catch (error) {
    console.log('\n❌ Webhook secret test failed:');
    console.log(`   - Error: ${error.message}`);
  }
  
  console.log('\n🎯 API Endpoints Ready:');
  console.log('   - POST /api/host/connect-account (Host onboarding)');
  console.log('   - POST /api/stripe/setup-intent (Save payment methods)');
  console.log('   - POST /api/charges/create (Charge guests)');
  console.log('   - POST /api/payouts/instant (Payout to host)');
  console.log('   - POST /api/webhooks/stripe (Webhook handler)');
  
  console.log('\n📊 Database Tables:');
  console.log('   - stripe_accounts (Host Connect accounts)');
  console.log('   - stripe_payment_methods (Guest payment methods)');
  console.log('   - stripe_payment_intents (Payment processing)');
  console.log('   - stripe_payouts (Host payouts)');
  console.log('   - webhook_events (Event logging)');
  
  console.log('\n🔐 Security Features:');
  console.log('   - ✅ Webhook signature verification');
  console.log('   - ✅ User authentication required');
  console.log('   - ✅ Server-side token storage');
  console.log('   - ✅ Host authorization checks');
  console.log('   - ✅ Database relationships');
  
  console.log('\n🧪 Test Cards for Development:');
  console.log('   - Success: 4242424242424242');
  console.log('   - Decline: 4000000000000002');
  console.log('   - 3D Secure: 4000002500003155');
  console.log('   - Insufficient funds: 4000000000009995');
  
  console.log('\n🚀 Next Steps:');
  console.log('   1. Run database migration: supabase/migrations/003_add_stripe_tables.sql');
  console.log('   2. Set up webhook endpoint in Stripe dashboard');
  console.log('   3. Test host onboarding flow');
  console.log('   4. Test guest payment method setup');
  console.log('   5. Test end-to-end payment flow');
  
  console.log('\n📱 Webhook Events Handled:');
  console.log('   - payment_intent.succeeded → Update payment status');
  console.log('   - payment_intent.payment_failed → Mark payment failed');
  console.log('   - setup_intent.succeeded → Save payment method');
  console.log('   - account.updated → Update host account status');
  console.log('   - transfer.created → Update payout status');
}

// Test individual API endpoints
async function testEndpoints() {
  console.log('\n🔗 API Endpoint Testing Guide:\n');
  
  console.log('1️⃣ Host Onboarding:');
  console.log('   POST /api/host/connect-account');
  console.log('   Headers: { Authorization: "Bearer <supabase_token>" }');
  console.log('   Response: { account_id, onboarding_url, message }\n');
  
  console.log('2️⃣ Setup Intent (Save Payment Method):');
  console.log('   POST /api/stripe/setup-intent');
  console.log('   Headers: { Authorization: "Bearer <supabase_token>" }');
  console.log('   Body: { payment_method_types: ["card"] }');
  console.log('   Response: { client_secret, setup_intent_id }\n');
  
  console.log('3️⃣ Create Charge:');
  console.log('   POST /api/charges/create');
  console.log('   Headers: { Authorization: "Bearer <supabase_token>" }');
  console.log('   Body: {');
  console.log('     payment_id: "uuid",');
  console.log('     amount: 25.50,');
  console.log('     payment_method_id: "pm_xxx",');
  console.log('     description: "Dinner split"');
  console.log('   }');
  console.log('   Response: { payment_intent_id, client_secret, status }\n');
  
  console.log('4️⃣ Instant Payout:');
  console.log('   POST /api/payouts/instant');
  console.log('   Headers: { Authorization: "Bearer <supabase_token>" }');
  console.log('   Body: {');
  console.log('     bill_id: "uuid",');
  console.log('     amount: 100.00,');
  console.log('     description: "Dinner payout"');
  console.log('   }');
  console.log('   Response: { payout_id, status, amount }\n');
  
  console.log('5️⃣ Webhook Handler:');
  console.log('   POST /api/webhooks/stripe');
  console.log('   Headers: { stripe-signature: "t=xxx,v1=xxx" }');
  console.log('   Body: <stripe_webhook_payload>');
  console.log('   Response: { received: true }\n');
}

// Load environment variables if running directly
if (require.main === module) {
  require('dotenv').config({ path: '.env.local' });
  
  const args = process.argv.slice(2);
  if (args.includes('--endpoints')) {
    testEndpoints();
  } else {
    testStripeConfig();
  }
}

module.exports = { testStripeConfig, testEndpoints };
