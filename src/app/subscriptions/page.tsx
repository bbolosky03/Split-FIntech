"use client";

import { useRouter } from 'next/navigation';
import { useSplitPayStore } from '@/lib/store';
import PhoneShell from '@/components/PhoneShell';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { formatDate, formatCurrency, getSubscriptionStatusColor } from '@/lib/subscription-helpers';

export default function SubscriptionsPage() {
  const router = useRouter();
  const { subscriptions } = useSplitPayStore();

  const handleCreateNew = () => {
    router.push('/subscriptions/new');
  };

  const handleViewSubscription = (id: string) => {
    router.push(`/subscriptions/${id}`);
  };

  return (
    <PhoneShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-text-primary">Subscriptions</h1>
            <p className="text-text-secondary">Manage recurring bills and payments</p>
          </div>
          <Button onClick={handleCreateNew} data-testid="btn-create-subscription">
            New
          </Button>
        </div>

        {subscriptions.length === 0 ? (
          <Card>
            <div className="text-center p-8">
              <p className="text-text-secondary mb-4">No subscriptions yet</p>
              <Button onClick={handleCreateNew} variant="outline">
                Create Your First Subscription
              </Button>
            </div>
          </Card>
        ) : (
          <div className="space-y-4">
            {subscriptions.map((subscription) => (
              <div
                key={subscription.id}
                className="cursor-pointer hover:shadow-lg transition-shadow"
                onClick={() => handleViewSubscription(subscription.id)}
              >
                <Card>
                <div className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="font-semibold text-text-primary mb-1">
                        {subscription.name}
                      </h3>
                      <p className="text-lg font-bold text-text-primary">
                        {formatCurrency(subscription.amount)}
                      </p>
                    </div>
                    <Badge 
                      variant={subscription.status === 'active' ? 'success' : subscription.status === 'paused' ? 'warn' : 'danger'}
                    >
                      {subscription.status}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-text-secondary">Next Run</p>
                      <p className="text-text-primary font-medium">
                        {formatDate(subscription.nextRunDate)}
                      </p>
                    </div>
                    <div>
                      <p className="text-text-secondary">Interval</p>
                      <p className="text-text-primary font-medium capitalize">
                        {subscription.interval}
                      </p>
                    </div>
                    <div>
                      <p className="text-text-secondary">Share Type</p>
                      <p className="text-text-primary font-medium capitalize">
                        {subscription.shareType}
                        {subscription.shareValue && (
                          <span className="ml-1">
                            ({subscription.shareValue}
                            {subscription.shareType === 'percentage' ? '%' : '$'})
                          </span>
                        )}
                      </p>
                    </div>
                    <div>
                      <p className="text-text-secondary">Auto-pay</p>
                      <p className="text-text-primary font-medium">
                        {subscription.autopay ? 'ON' : 'OFF'}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 pt-3 border-t border-border">
                    <div className="flex items-center justify-between text-xs text-text-secondary">
                      <span>Created {formatDate(subscription.createdAt)}</span>
                      <span>Tap to view details →</span>
                    </div>
                  </div>
                                  </div>
                </Card>
              </div>
            ))}
          </div>
        )}

        <div className="text-center text-sm text-text-secondary">
          <p>Subscriptions automatically generate invoices and process payments</p>
        </div>
      </div>
    </PhoneShell>
  );
}
