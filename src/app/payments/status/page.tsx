"use client";

import { useSplitPayStore } from '@/lib/store';
import PhoneShell from '@/components/PhoneShell';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

export default function PaymentsStatusPage() {
  const { payments, currentGroup } = useSplitPayStore();

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'paid':
        return <Badge variant="success" size="sm">Paid ✓</Badge>;
      case 'pending':
        return <Badge variant="warn" size="sm">Pending ⏳</Badge>;
      case 'failed':
        return <Badge variant="danger" size="sm">Failed ❌</Badge>;
      case 'authorized':
        return <Badge variant="neutral" size="sm">Authorized 🔒</Badge>;
      default:
        return <Badge variant="neutral" size="sm">{status}</Badge>;
    }
  };

  const getMethodBadge = (method: string) => {
    switch (method) {
      case 'card':
        return <Badge variant="neutral" size="sm">💳 Card</Badge>;
      case 'bank':
        return <Badge variant="success" size="sm">🏦 Bank</Badge>;
      case 'wallet':
        return <Badge variant="warn" size="sm">📱 Wallet</Badge>;
      default:
        return <Badge variant="neutral" size="sm">{method}</Badge>;
    }
  };

  const getMemberName = (userId: string) => {
    if (!currentGroup) return 'Unknown';
    const member = currentGroup.members.find(m => m.id === userId);
    return member?.name || 'Unknown';
  };

  const handleSendReminder = () => {
    // Simulate sending reminder
    alert('Reminder sent!');
  };

  const handleOpenWallet = (ref: string) => {
    // Simulate opening wallet
    alert(`Opening wallet for: ${ref}`);
  };

  const handleRetryPayment = (payment: any) => {
    // Simulate retrying failed payment
    alert(`Retrying payment for ${getMemberName(payment.userId)}`);
  };

  const getPaymentDetails = (payment: any) => {
    if (payment.ref && payment.ref.startsWith('pi_')) {
      return (
        <div className="text-xs text-text-secondary mt-1">
          Stripe Payment Intent: {payment.ref.slice(-8)}...
        </div>
      );
    }
    return null;
  };

  const getPaymentActions = (payment: any) => {
    if (payment.status === 'failed') {
      return (
        <Button
          size="sm"
          variant="outline"
          onClick={() => handleRetryPayment(payment)}
          className="mt-2"
        >
          Retry Payment
        </Button>
      );
    }
    
    if (payment.status === 'pending' && payment.ref && payment.ref.includes('walletRequest')) {
      return (
        <Button
          size="sm"
          variant="outline"
          onClick={() => handleOpenWallet(payment.ref!)}
          className="mt-2"
        >
          Open Wallet
        </Button>
      );
    }
    
    return null;
  };

  return (
    <PhoneShell>
      <div className="space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-text-primary">Payment Status</h1>
          <h2 className="text-text-secondary">Track your friends' payments</h2>
        </div>

        {payments.length === 0 ? (
          <Card>
            <div className="text-center py-8">
              <p className="text-text-secondary">No payments to display</p>
              <p className="text-xs text-text-secondary mt-2">
                Payments will appear here after processing charges
              </p>
            </div>
          </Card>
        ) : (
          <div className="space-y-3">
            {payments.map((payment, index) => (
              <Card key={index}>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-text-primary">{getMemberName(payment.userId)}</p>
                      <p className="text-sm text-text-secondary">${payment.amount.toFixed(2)}</p>
                      {getPaymentDetails(payment)}
                    </div>
                    <div className="flex items-center space-x-2">
                      {getMethodBadge(payment.method)}
                      {getStatusBadge(payment.status)}
                    </div>
                  </div>
                  
                  {getPaymentActions(payment)}
                </div>
              </Card>
            ))}
          </div>
        )}

        <div className="space-y-3">
          <Button 
            variant="outline"
            className="w-full"
            onClick={handleSendReminder}
          >
            Send Reminder
          </Button>
          
          <Button 
            variant="outline"
            className="w-full"
            onClick={() => window.location.reload()}
          >
            Refresh Status
          </Button>
        </div>
      </div>
    </PhoneShell>
  );
}
