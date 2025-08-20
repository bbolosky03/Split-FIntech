"use client";

import { useRouter } from 'next/navigation';
import PhoneShell from '@/components/PhoneShell';
import { Button } from '@/components/ui/Button';

export default function SplashPage() {
  const router = useRouter();

  return (
    <PhoneShell>
      <div className="flex flex-col items-center justify-center h-full text-center space-y-8">
        <div className="space-y-4">
          <h1 className="text-text-primary">SplitPay</h1>
          <h2 className="text-text-secondary">Split bills instantly with friends</h2>
        </div>
        
        <div className="space-y-4">
          <p className="text-text-secondary max-w-sm">
            Automatically charge friends or request payments. 
            No more awkward money conversations.
          </p>
          
          <Button 
            size="lg" 
            onClick={() => router.push('/group/join')}
            data-testid="btn-start"
          >
            Get Started
          </Button>
        </div>
      </div>
    </PhoneShell>
  );
}
