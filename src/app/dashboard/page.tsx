"use client";

import { useRouter } from 'next/navigation';
import { useSplitPayStore } from '@/lib/store';
import { useAuth } from '@/hooks/useAuth';
import PhoneShell from '@/components/PhoneShell';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

export default function DashboardPage() {
  const router = useRouter();
  const { resetFlow } = useSplitPayStore();
  const { user, signOut, loading } = useAuth();

  const handleNewSplit = () => {
    resetFlow();
    router.push('/group/join');
  };

  const handleSignOut = async () => {
    await signOut();
    router.push('/auth');
  };

  // Mock recent splits data
  const recentSplits = [
    { id: '1', title: 'Dinner at Italian Place', amount: 89.50, date: '2 days ago', status: 'completed' },
    { id: '2', title: 'Coffee Run', amount: 24.75, date: '1 week ago', status: 'completed' },
    { id: '3', title: 'Movie Night', amount: 45.00, date: '2 weeks ago', status: 'completed' }
  ];

  if (loading) {
    return (
      <PhoneShell>
        <div className="flex items-center justify-center h-full">
          <div className="text-text-secondary">Loading...</div>
        </div>
      </PhoneShell>
    );
  }

  if (!user) {
    router.push('/auth');
    return null;
  }

  return (
    <PhoneShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <h1 className="text-text-primary">Dashboard</h1>
            <h2 className="text-text-secondary">Welcome back, {user.email}!</h2>
          </div>
          <Button 
            variant="outline"
            size="sm"
            onClick={handleSignOut}
          >
            Sign Out
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Button 
            size="lg"
            className="w-full"
            onClick={handleNewSplit}
            data-testid="btn-new-split"
          >
            Start a New Split
          </Button>
          
          <Button 
            size="lg"
            variant="secondary"
            className="w-full"
            onClick={() => router.push('/subscriptions')}
            data-testid="btn-subscriptions"
          >
            Subscriptions
          </Button>
        </div>

        <div className="space-y-4">
          <h2 className="text-text-primary">Recent Splits</h2>
          
          {recentSplits.map((split) => (
            <Card key={split.id}>
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <h3 className="font-medium text-text-primary">{split.title}</h3>
                  <p className="text-text-secondary">{split.date}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-text-primary">${split.amount.toFixed(2)}</p>
                  <Badge variant="success" size="sm">
                    {split.status}
                  </Badge>
                </div>
              </div>
            </Card>
          ))}
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-text-primary">Active Subscriptions</h2>
            <Button 
              variant="outline"
              size="sm"
              onClick={() => router.push('/subscriptions')}
            >
              View All
            </Button>
          </div>
          
          <Card>
            <div className="p-4 text-center">
              <p className="text-2xl font-bold text-text-primary">2</p>
              <p className="text-text-secondary">Active subscriptions</p>
              <p className="text-sm text-text-secondary mt-1">
                Next billing: Netflix & Chill on Feb 15
              </p>
            </div>
          </Card>
        </div>

        <div className="text-center">
          <Button 
            variant="outline"
            onClick={() => router.push('/settings/payment-methods')}
          >
            Payment Settings
          </Button>
        </div>
      </div>
    </PhoneShell>
  );
}
