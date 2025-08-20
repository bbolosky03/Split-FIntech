"use client";

import { useRouter } from 'next/navigation';
import PhoneShell from '@/components/PhoneShell';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

export default function HostPayPage() {
  const router = useRouter();

  return (
    <PhoneShell>
      <div className="space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-text-primary">Host Payment</h1>
          <h2 className="text-text-secondary">You're covering the bill upfront</h2>
        </div>

        <Card>
          <div className="text-center space-y-4">
            <div className="text-6xl">💳</div>
            <div className="space-y-2">
              <h3 className="text-lg font-semibold text-text-primary">Pay the Restaurant</h3>
              <p className="text-text-secondary">
                Use your card to pay the full bill amount. 
                We'll help you split it with your friends afterward.
              </p>
            </div>
          </div>
        </Card>

        <div className="space-y-4">
          <div className="text-center text-sm text-text-secondary">
            <p>Once you've paid, tap continue to import the bill details</p>
          </div>
          
          <Button 
            className="w-full"
            onClick={() => router.push('/bill/import')}
            data-testid="btn-continue-after-pay"
          >
            Continue
          </Button>
        </div>
      </div>
    </PhoneShell>
  );
}
