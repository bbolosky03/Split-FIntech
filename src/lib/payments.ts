import { Group, Bill, Payment, Participant } from './types';

// Mock payment processing functions
export async function processCard(amount: number): Promise<'paid' | 'failed'> {
  // 80% success rate
  return Math.random() < 0.8 ? 'paid' : 'failed';
}

export async function processBank(amount: number): Promise<'paid' | 'failed'> {
  // 90% success rate with 1s delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  return Math.random() < 0.9 ? 'paid' : 'failed';
}

export async function requestWalletApproval(amount: number): Promise<'pending'> {
  // Return pending for wallet requests
  return 'pending';
}

export async function instantPayoutToHost(total: number): Promise<'paid'> {
  // Simulate instant payout
  return 'paid';
}

export async function achPayoutToHost(total: number): Promise<'paid'> {
  // Simulate ACH payout
  return 'paid';
}

export async function orchestratePayments(group: Group, bill: Bill): Promise<Payment[]> {
  const payments: Payment[] = [];
  
  for (const member of group.members) {
    const amount = bill.shares[member.id] || 0;
    
    if (amount <= 0) continue;
    
    let status: 'paid' | 'failed' | 'pending';
    let ref: string | undefined;
    
    if (member.autopay && (member.method === 'card' || member.method === 'bank')) {
      // Attempt immediate charge
      if (member.method === 'card') {
        status = await processCard(amount);
      } else {
        status = await processBank(amount);
      }
    } else {
      // Mark as pending for wallet approval
      status = 'pending';
      ref = `walletRequest://venmo?amount=${amount}&user=${member.id}`;
    }
    
    payments.push({
      userId: member.id,
      amount,
      status,
      method: member.method,
      ref
    });
  }
  
  return payments;
}
