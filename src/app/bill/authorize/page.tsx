"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSplitPayStore } from '@/lib/store';
import PhoneShell from '@/components/PhoneShell';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

export default function BillAuthorizePage() {
  const router = useRouter();
  const { currentGroup, currentBill, setPayments } = useSplitPayStore();
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRequestAndCharge = async () => {
    if (!currentBill?.id || !currentGroup) {
      setError('No bill or group found');
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      // Build items array for Stripe charges
      const items = currentGroup.members
        .filter(member => member.id !== 'u1') // Exclude host
        .map(member => {
          const share = currentBill.shares[member.id] || 0;
          return {
            userId: member.id,
            amountCents: Math.round(share * 100), // Convert to cents
            paymentMethodId: member.method === 'card' ? 'pm_demo_card' : 'pm_demo_bank', // Demo payment method IDs
          };
        });

      // Create charges via Stripe API
      const response = await fetch('/api/charges/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          billId: currentBill.id,
          items,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create charges');
      }

      const result = await response.json();
      
      // Convert Stripe results to store format
      const storePayments = result.results.map((payment: any) => ({
        userId: payment.userId,
        amount: payment.amount / 100, // Convert from cents
        status: payment.status === 'succeeded' ? 'paid' : 
                payment.status === 'requires_action' ? 'pending' : 'failed',
        method: 'card', // All Stripe payments are card-based
        ref: payment.intentId,
      }));

      // Update store with payment results
      setPayments(storePayments);

      // Check if any payments succeeded and trigger host payout
      const hasSuccessfulPayments = result.results.some((p: any) => p.status === 'succeeded');
      if (hasSuccessfulPayments) {
        try {
          // Calculate host's due amount (total minus successful payments)
          const successfulAmount = result.results
            .filter((p: any) => p.status === 'succeeded')
            .reduce((sum: number, p: any) => sum + p.amount, 0);
          
          // Trigger instant payout to host
          await fetch('/api/payouts/instant', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              amountCents: Math.round(successfulAmount),
              billId: currentBill.id,
            }),
          });
        } catch (payoutError) {
          console.error('Payout error:', payoutError);
          // Don't fail the main flow for payout errors
        }
      }

      console.log('Stripe charges completed:', result);
      router.push('/bill/confirmation');

    } catch (error: any) {
      console.error('Charge creation error:', error);
      setError(error.message);
    } finally {
      setIsProcessing(false);
    }
  };

  if (!currentGroup || !currentBill) {
    return (
      <PhoneShell>
        <div className="text-center">
          <p className="text-text-secondary">No group or bill found. Please start over.</p>
        </div>
      </PhoneShell>
    );
  }

  return (
    <PhoneShell>
      <div className="space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-text-primary">Review & Authorize</h1>
          <h2 className="text-text-secondary">Confirm the split and payment methods</h2>
        </div>

        <Card>
          <div className="space-y-4">
            <div className="text-center p-4 bg-surface rounded-xl border border-border">
              <p className="text-lg font-semibold text-text-primary">
                Total: ${currentBill.total.toFixed(2)}
              </p>
            </div>

            <div className="space-y-3">
              {currentGroup.members.map((member) => {
                const share = currentBill.shares[member.id] || 0;
                return (
                  <div key={member.id} className="flex items-center justify-between p-3 bg-surface rounded-xl border border-border">
                    <div className="flex-1">
                      <p className="font-medium text-text-primary">{member.name}</p>
                      <div className="flex items-center space-x-2 mt-1">
                        <Badge 
                          variant={member.method === 'card' ? 'neutral' : member.method === 'bank' ? 'success' : 'warn'}
                          size="sm"
                        >
                          {member.method}
                        </Badge>
                        <Badge 
                          variant={member.autopay ? 'success' : 'neutral'}
                          size="sm"
                        >
                          {member.autopay ? 'Auto-pay ON' : 'Auto-pay OFF'}
                        </Badge>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-text-primary">${share.toFixed(2)}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </Card>

        <div className="space-y-4">
          <div className="text-center text-sm text-text-secondary">
            <p>Auto-pay enabled members will be charged immediately via Stripe. Others will receive payment requests.</p>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-500/20 text-red-400 border border-red-500/30">
              <p className="text-sm">{error}</p>
            </div>
          )}
          
          <Button 
            className="w-full"
            onClick={handleRequestAndCharge}
            disabled={isProcessing}
            data-testid="btn-request-charge"
          >
            {isProcessing ? 'Processing Stripe Charges...' : 'Request & Charge'}
          </Button>
        </div>
      </div>
    </PhoneShell>
  );
}
