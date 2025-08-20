"use client";

import { useRouter } from 'next/navigation';
import { useSplitPayStore } from '@/lib/store';
import PhoneShell from '@/components/PhoneShell';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

export default function ConfirmGroupPage() {
  const router = useRouter();
  const { currentGroup } = useSplitPayStore();

  if (!currentGroup) {
    return (
      <PhoneShell>
        <div className="text-center">
          <p className="text-text-secondary">No group found. Please join a group first.</p>
        </div>
      </PhoneShell>
    );
  }

  return (
    <PhoneShell>
      <div className="space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-text-primary">Confirm Your Party</h1>
          <h2 className="text-text-secondary">Review who's in your group</h2>
        </div>

        <Card>
          <div className="space-y-4">
            <h3 className="font-semibold text-text-primary">{currentGroup.title}</h3>
            <div className="space-y-3">
              {currentGroup.members.map((member) => (
                <div key={member.id} className="flex items-center justify-between p-3 bg-surface rounded-lg">
                  <div>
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
                </div>
              ))}
            </div>
          </div>
        </Card>

        <Button 
          className="w-full"
          onClick={() => router.push('/host/pay')}
          data-testid="btn-im-host"
        >
          I'm the Host
        </Button>
      </div>
    </PhoneShell>
  );
}
