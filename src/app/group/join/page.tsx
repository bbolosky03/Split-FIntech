"use client";

import { useRouter } from 'next/navigation';
import { useSplitPayStore } from '@/lib/store';
import PhoneShell from '@/components/PhoneShell';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

export default function JoinGroupPage() {
  const router = useRouter();
  const { joinGroupByCode, joinGroupNearby } = useSplitPayStore();

  const handleJoinByCode = () => {
    joinGroupByCode('DEMO');
    router.push('/group/confirm');
  };

  const handleJoinByLink = () => {
    joinGroupByCode('DEMO');
    router.push('/group/confirm');
  };

  const handleJoinNearby = () => {
    joinGroupNearby();
    router.push('/group/confirm');
  };

  return (
    <PhoneShell>
      <div className="space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-text-primary">Join a Group</h1>
          <h2 className="text-text-secondary">Choose how you'd like to join</h2>
        </div>

        <div className="space-y-4">
          <Card>
            <Button 
              variant="outline" 
              className="w-full justify-center"
              onClick={handleJoinByCode}
              data-testid="btn-qr"
            >
              📱 Scan QR Code
            </Button>
          </Card>

          <Card>
            <Button 
              variant="outline" 
              className="w-full justify-center"
              onClick={handleJoinByLink}
              data-testid="btn-link"
            >
              🔗 Invite Link
            </Button>
          </Card>

          <Card>
            <Button 
              variant="outline" 
              className="w-full justify-center"
              onClick={handleJoinNearby}
              data-testid="btn-nearby"
            >
              📍 Join Nearby
            </Button>
          </Card>
        </div>
      </div>
    </PhoneShell>
  );
}
