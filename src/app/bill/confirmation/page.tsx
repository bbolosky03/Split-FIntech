"use client";

import { useRouter } from 'next/navigation';
import PhoneShell from '@/components/PhoneShell';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

export default function BillConfirmationPage() {
  const router = useRouter();

  return (
    <PhoneShell>
      <div className="space-y-6">
        <div className="text-center space-y-4">
          <div className="text-6xl">🎉</div>
          <h1 className="text-text-primary">Bill Split Sent!</h1>
          <h2 className="text-text-secondary">Your friends have been notified</h2>
        </div>

        <Card>
          <div className="text-center space-y-4">
            <div className="text-4xl">📱</div>
            <div className="space-y-2">
              <h3 className="text-lg font-semibold text-text-primary">What happens next?</h3>
              <p className="text-text-secondary text-sm">
                • Auto-pay members will be charged immediately<br/>
                • Others will receive payment requests<br/>
                • You'll get paid out automatically
              </p>
            </div>
          </div>
        </Card>

        <div className="space-y-3">
          <Button 
            variant="outline"
            className="w-full"
            onClick={() => router.push('/payments/status')}
            data-testid="btn-view-status"
          >
            View Status
          </Button>
          
          <Button 
            className="w-full"
            onClick={() => router.push('/dashboard')}
            data-testid="btn-back-dashboard"
          >
            Back to Dashboard
          </Button>
        </div>
      </div>
    </PhoneShell>
  );
}
