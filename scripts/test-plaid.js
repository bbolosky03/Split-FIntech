const { Configuration, PlaidApi, PlaidEnvironments } = require('plaid');

// Test Plaid configuration
async function testPlaidConfig() {
  console.log('🧪 Testing Plaid Configuration...\n');
  
  // Check environment variables
  const requiredVars = ['PLAID_CLIENT_ID', 'PLAID_SECRET', 'PLAID_ENV'];
  const missingVars = requiredVars.filter(varName => !process.env[varName]);
  
  if (missingVars.length > 0) {
    console.log('❌ Missing environment variables:');
    missingVars.forEach(varName => console.log(`   - ${varName}`));
    console.log('\nPlease set these in your .env.local file');
    return;
  }
  
  console.log('✅ Environment variables found:');
  console.log(`   - PLAID_CLIENT_ID: ${process.env.PLAID_CLIENT_ID ? '✓ Set' : '❌ Missing'}`);
  console.log(`   - PLAID_SECRET: ${process.env.PLAID_SECRET ? '✓ Set' : '❌ Missing'}`);
  console.log(`   - PLAID_ENV: ${process.env.PLAID_ENV}`);
  
  // Test Plaid client initialization
  try {
    const configuration = new Configuration({
      basePath: process.env.PLAID_ENV === 'sandbox' ? PlaidEnvironments.sandbox : PlaidEnvironments.development,
      baseOptions: {
        headers: {
          'PLAID-CLIENT-ID': process.env.PLAID_CLIENT_ID,
          'PLAID-SECRET': process.env.PLAID_SECRET,
        },
      },
    });
    
    const plaidClient = new PlaidApi(configuration);
    console.log('\n✅ Plaid client initialized successfully');
    console.log(`   - Environment: ${process.env.PLAID_ENV}`);
    console.log(`   - Base URL: ${configuration.basePath}`);
    
  } catch (error) {
    console.log('\n❌ Failed to initialize Plaid client:');
    console.log(`   - Error: ${error.message}`);
  }
  
  console.log('\n🎯 Next steps:');
  console.log('   1. Make sure your .env.local file has the correct Plaid credentials');
  console.log('   2. Run the database migration: supabase/migrations/002_add_plaid_items.sql');
  console.log('   3. Test the API endpoints in your browser');
  console.log('   4. Check the Settings → Payment Methods page for bank connection status');
}

// Load environment variables if running directly
if (require.main === module) {
  require('dotenv').config({ path: '.env.local' });
  testPlaidConfig();
}

module.exports = { testPlaidConfig };
