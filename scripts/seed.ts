import { createClient } from '@supabase/supabase-js'
import { config } from 'dotenv'

// Load environment variables
config()

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

async function seed() {
  console.log('🌱 Starting database seed...')

  try {
    // Create sample users
    console.log('Creating users...')
    const { data: user1, error: user1Error } = await supabase
      .from('users')
      .insert({
        email: 'alice@example.com',
        name: 'Alice Johnson',
        autopay: true,
        autopay_limit: 100.00
      })
      .select()
      .single()

    if (user1Error) throw user1Error

    const { data: user2, error: user2Error } = await supabase
      .from('users')
      .insert({
        email: 'bob@example.com',
        name: 'Bob Smith',
        autopay: true,
        autopay_limit: 75.00
      })
      .select()
      .single()

    if (user2Error) throw user2Error

    const { data: user3, error: user3Error } = await supabase
      .from('users')
      .insert({
        email: 'charlie@example.com',
        name: 'Charlie Brown',
        autopay: false,
        autopay_limit: 50.00
      })
      .select()
      .single()

    if (user3Error) throw user3Error

    console.log('✅ Users created successfully')

    // Create payment methods
    console.log('Creating payment methods...')
    const { data: paymentMethod1, error: pm1Error } = await supabase
      .from('payment_methods')
      .insert({
        user_id: user1.id,
        type: 'card',
        provider: 'stripe',
        last_four: '4242',
        is_default: true,
        is_active: true
      })
      .select()
      .single()

    if (pm1Error) throw pm1Error

    const { data: paymentMethod2, error: pm2Error } = await supabase
      .from('payment_methods')
      .insert({
        user_id: user2.id,
        type: 'bank',
        provider: 'plaid',
        last_four: '1234',
        is_default: true,
        is_active: true
      })
      .select()
      .single()

    if (pm2Error) throw pm2Error

    const { data: paymentMethod3, error: pm3Error } = await supabase
      .from('payment_methods')
      .insert({
        user_id: user3.id,
        type: 'wallet',
        provider: 'venmo',
        is_default: true,
        is_active: true
      })
      .select()
      .single()

    if (pm3Error) throw pm3Error

    console.log('✅ Payment methods created successfully')

    // Update users with default payment method IDs
    await supabase
      .from('users')
      .update({ default_payment_method_id: paymentMethod1.id })
      .eq('id', user1.id)

    await supabase
      .from('users')
      .update({ default_payment_method_id: paymentMethod2.id })
      .eq('id', user2.id)

    await supabase
      .from('users')
      .update({ default_payment_method_id: paymentMethod3.id })
      .eq('id', user3.id)

    // Create a sample group
    console.log('Creating sample group...')
    const { data: group, error: groupError } = await supabase
      .from('groups')
      .insert({
        title: 'Dinner Club',
        description: 'Monthly dinner meetups',
        host_id: user1.id,
        invite_code: 'DEMO123'
      })
      .select()
      .single()

    if (groupError) throw groupError

    console.log('✅ Group created successfully')

    // Add group members
    console.log('Adding group members...')
    await supabase.from('group_members').insert([
      { group_id: group.id, user_id: user1.id, role: 'host' },
      { group_id: group.id, user_id: user2.id, role: 'member' },
      { group_id: group.id, user_id: user3.id, role: 'member' }
    ])

    console.log('✅ Group members added successfully')

    // Create a sample bill
    console.log('Creating sample bill...')
    const { data: bill, error: billError } = await supabase
      .from('bills')
      .insert({
        group_id: group.id,
        host_id: user1.id,
        title: 'Italian Restaurant Dinner',
        subtotal: 120.00,
        tax: 12.00,
        tip: 24.00,
        total: 156.00,
        status: 'active'
      })
      .select()
      .single()

    if (billError) throw billError

    console.log('✅ Bill created successfully')

    // Create bill items
    console.log('Creating bill items...')
    await supabase.from('bill_items').insert([
      {
        bill_id: bill.id,
        name: 'Margherita Pizza',
        amount: 18.00,
        quantity: 2
      },
      {
        bill_id: bill.id,
        name: 'Pasta Carbonara',
        amount: 22.00,
        quantity: 1
      },
      {
        bill_id: bill.id,
        name: 'Caesar Salad',
        amount: 14.00,
        quantity: 1
      },
      {
        bill_id: bill.id,
        name: 'Tiramisu',
        amount: 12.00,
        quantity: 1
      },
      {
        bill_id: bill.id,
        name: 'Wine',
        amount: 54.00,
        quantity: 1
      }
    ])

    console.log('✅ Bill items created successfully')

    // Create sample payments
    console.log('Creating sample payments...')
    await supabase.from('payments').insert([
      {
        bill_id: bill.id,
        user_id: user1.id,
        amount: 52.00,
        status: 'paid',
        payment_method_id: paymentMethod1.id,
        method: 'card',
        processed_at: new Date().toISOString()
      },
      {
        bill_id: bill.id,
        user_id: user2.id,
        amount: 52.00,
        status: 'paid',
        payment_method_id: paymentMethod2.id,
        method: 'bank',
        processed_at: new Date().toISOString()
      },
      {
        bill_id: bill.id,
        user_id: user3.id,
        amount: 52.00,
        status: 'pending',
        method: 'wallet',
        reference: 'walletRequest://venmo?amount=52.00&user=' + user3.id
      }
    ])

    console.log('✅ Payments created successfully')

    // Create sample webhook events
    console.log('Creating sample webhook events...')
    await supabase.from('webhook_events').insert([
      {
        event_type: 'payment.succeeded',
        payload: {
          payment_id: 'pi_1234567890',
          amount: 5200,
          currency: 'usd'
        },
        status: 'processed'
      },
      {
        event_type: 'payment.failed',
        payload: {
          payment_id: 'pi_0987654321',
          amount: 5200,
          currency: 'usd',
          failure_reason: 'insufficient_funds'
        },
        status: 'processed'
      }
    ])

    console.log('✅ Webhook events created successfully')

    console.log('🎉 Database seeding completed successfully!')
    console.log('\n📊 Sample data created:')
    console.log(`- Users: ${user1.email}, ${user2.email}, ${user3.email}`)
    console.log(`- Group: ${group.title} (${group.invite_code})`)
    console.log(`- Bill: ${bill.title} ($${bill.total})`)
    console.log(`- Payments: 2 paid, 1 pending`)

  } catch (error) {
    console.error('❌ Error seeding database:', error)
    process.exit(1)
  }
}

// Run the seed function
seed()
