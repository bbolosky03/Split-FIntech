import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { orchestratePayments } from '@/lib/orchestrator';

export async function POST(request: NextRequest) {
  try {
    // Get the authenticated user (host)
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Parse request body
    const { bill_id } = await request.json();

    if (!bill_id) {
      return NextResponse.json(
        { error: 'Missing bill_id' },
        { status: 400 }
      );
    }

    // Verify the user is the host of this bill
    const { data: bill, error: billError } = await supabase
      .from('bills')
      .select('id, host_id, title, total')
      .eq('id', bill_id)
      .single();

    if (billError || !bill) {
      return NextResponse.json(
        { error: 'Bill not found' },
        { status: 404 }
      );
    }

    if (bill.host_id !== user.id) {
      return NextResponse.json(
        { error: 'Only the bill host can orchestrate payments' },
        { status: 403 }
      );
    }

    // Run the payment orchestrator
    console.log(`Orchestrating payments for bill ${bill_id}...`);
    const result = await orchestratePayments(bill_id, user.id);

    // Update bill status
    await supabase
      .from('bills')
      .update({ 
        status: 'processing',
        updated_at: new Date().toISOString()
      })
      .eq('id', bill_id);

    // Return orchestration results
    return NextResponse.json({
      success: true,
      bill_id,
      bill_title: bill.title,
      payments: result.payments,
      host_payout: result.hostPayout,
      summary: {
        total_amount: bill.total,
        total_paid: result.totalPaid,
        total_pending: result.totalPending,
        total_failed: result.totalFailed,
        participants_count: result.payments.length,
        paid_count: result.payments.filter(p => p.status === 'paid').length,
        pending_count: result.payments.filter(p => p.status === 'pending').length,
        failed_count: result.payments.filter(p => p.status === 'failed').length,
      },
      message: `Processed ${result.payments.length} payments. $${result.totalPaid.toFixed(2)} collected successfully.`
    });

  } catch (error: any) {
    console.error('Orchestration error:', error);
    return NextResponse.json(
      { 
        error: 'Payment orchestration failed', 
        details: error.message 
      },
      { status: 500 }
    );
  }
}
