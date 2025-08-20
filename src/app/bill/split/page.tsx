"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSplitPayStore } from '@/lib/store';
import PhoneShell from '@/components/PhoneShell';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';

export default function BillSplitPage() {
  const router = useRouter();
  const { currentGroup, currentBill, setShares } = useSplitPayStore();
  const [memberShares, setMemberShares] = useState<Record<string, number>>({});

  useEffect(() => {
    if (currentGroup && currentBill) {
      // Calculate equal shares
      const memberCount = currentGroup.members.length;
      const equalShare = currentBill.total / memberCount;
      const shares: Record<string, number> = {};
      
      currentGroup.members.forEach(member => {
        shares[member.id] = equalShare;
      });
      
      setMemberShares(shares);
    }
  }, [currentGroup, currentBill]);

  const handleShareChange = (memberId: string, value: string) => {
    const amount = parseFloat(value) || 0;
    setMemberShares(prev => ({
      ...prev,
      [memberId]: amount
    }));
  };

  const handleConfirmSplit = () => {
    setShares(memberShares);
    router.push('/bill/authorize');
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

  const totalShares = Object.values(memberShares).reduce((sum, share) => sum + share, 0);
  const difference = currentBill.total - totalShares;

  return (
    <PhoneShell>
      <div className="space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-text-primary">Split the Bill</h1>
          <h2 className="text-text-secondary">Adjust individual shares as needed</h2>
        </div>

        <Card>
          <div className="space-y-4">
            <div className="text-center p-4 bg-surface rounded-xl border border-border">
              <p className="text-sm text-text-primary">
                Total: <span className="font-semibold">${currentBill.total.toFixed(2)}</span>
              </p>
              <p className={`text-xs ${difference === 0 ? 'text-green-400' : 'text-red-400'}`}>
                {difference === 0 ? '✓ Split is balanced' : `Difference: $${difference.toFixed(2)}`}
              </p>
            </div>

            <div className="space-y-3">
              {currentGroup.members.map((member) => (
                <div key={member.id} className="flex items-center space-x-3">
                  <div className="flex-1">
                    <p className="font-medium text-text-primary">{member.name}</p>
                  </div>
                  <div className="w-24">
                    <Input
                      type="number"
                      placeholder="0.00"
                      value={memberShares[member.id]?.toFixed(2) || ''}
                      onChange={(e) => handleShareChange(member.id, e.target.value)}
                      className="text-right"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <Button 
          className="w-full"
          onClick={handleConfirmSplit}
          disabled={Math.abs(difference) > 0.01}
          data-testid="btn-confirm-split"
        >
          Confirm Split
        </Button>
      </div>
    </PhoneShell>
  );
}
