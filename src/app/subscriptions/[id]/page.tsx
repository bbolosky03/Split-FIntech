"use client";

import { useParams, useRouter } from 'next/navigation';
import { useSplitPayStore } from '@/lib/store';
import PhoneShell from '@/components/PhoneShell';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { formatDate, formatCurrency, getSubscriptionStatusColor } from '@/lib/subscription-helpers';
import { useState } from 'react';

export default function SubscriptionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { subscriptions, invoices, pauseSubscription, cancelSubscription, generateInvoice, runBilling } = useSplitPayStore();
  
  const subscriptionId = params.id as string;
  const subscription = subscriptions.find(sub => sub.id === subscriptionId);
  const subscriptionInvoices = invoices.filter(inv => inv.subscriptionId === subscriptionId);

  const [isGeneratingInvoice, setIsGeneratingInvoice] = useState(false);
  const [isRunningBilling, setIsRunningBilling] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!subscription) {
    return (
      <PhoneShell>
        <div className="text-center">
          <p className="text-text-secondary">Subscription not found</p>
        </div>
      </PhoneShell>
    );
  }

  const handleGenerateInvoice = async () => {
    setIsGeneratingInvoice(true);
    setError(null);
    
    try {
      const invoice = generateInvoice(subscriptionId);
      router.push(`/subscriptions/${subscriptionId}/invoice/${invoice.id}`);
    } catch (error: any) {
      setError(error.message || 'Failed to generate invoice');
    } finally {
      setIsGeneratingInvoice(false);
    }
  };

  const handleRunBilling = async (invoiceId: string) => {
    setIsRunningBilling(true);
    setError(null);
    
    try {
      await runBilling(invoiceId);
      // Refresh the page to show updated invoice status
      window.location.reload();
    } catch (error: any) {
      setError(error.message || 'Failed to run billing');
    } finally {
      setIsRunningBilling(false);
    }
  };

  const handlePause = () => {
    pauseSubscription(subscriptionId);
  };

  const handleCancel = () => {
    if (confirm('Are you sure you want to cancel this subscription? This action cannot be undone.')) {
      cancelSubscription(subscriptionId);
    }
  };

  const handleViewInvoice = (invoiceId: string) => {
    router.push(`/subscriptions/${subscriptionId}/invoice/${invoiceId}`);
  };

  return (
    <PhoneShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-text-primary">{subscription.name}</h1>
            <p className="text-text-secondary">Subscription Details</p>
          </div>
          <Badge variant={subscription.status === 'active' ? 'success' : subscription.status === 'paused' ? 'warn' : 'danger'}>
            {subscription.status}
          </Badge>
        </div>

        {/* Summary Card */}
        <Card>
          <div className="p-4 space-y-4">
            <div className="text-center">
              <p className="text-3xl font-bold text-text-primary">
                {formatCurrency(subscription.amount)}
              </p>
              <p className="text-text-secondary capitalize">
                {subscription.interval} • {subscription.shareType} split
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-text-secondary">Next Run</p>
                <p className="text-text-primary font-medium">
                  {formatDate(subscription.nextRunDate)}
                </p>
              </div>
              <div>
                <p className="text-text-secondary">Start Date</p>
                <p className="text-text-primary font-medium">
                  {formatDate(subscription.startDate)}
                </p>
              </div>
              <div>
                <p className="text-text-secondary">Auto-pay</p>
                <p className="text-text-primary font-medium">
                  {subscription.autopay ? 'ON' : 'OFF'}
                </p>
              </div>
              <div>
                <p className="text-text-secondary">Auto-pay Limit</p>
                <p className="text-text-primary font-medium">
                  {formatCurrency(subscription.autopayLimit)}
                </p>
              </div>
            </div>
          </div>
        </Card>

        {/* Actions Card */}
        <Card>
          <div className="p-4 space-y-3">
            <h3 className="font-semibold text-text-primary">Actions</h3>
            
            <div className="grid grid-cols-2 gap-3">
              <Button
                onClick={handleGenerateInvoice}
                disabled={isGeneratingInvoice || subscription.status !== 'active'}
                data-testid="btn-generate-invoice"
              >
                {isGeneratingInvoice ? 'Generating...' : 'Generate Invoice'}
              </Button>
              
              <Button
                variant="secondary"
                onClick={handlePause}
                disabled={subscription.status !== 'active'}
              >
                Pause
              </Button>
            </div>

            <Button
              variant="outline"
              onClick={handleCancel}
              className="w-full"
              disabled={subscription.status === 'cancelled'}
            >
              Cancel Subscription
            </Button>
          </div>
        </Card>

        {/* Invoices Card */}
        <Card>
          <div className="p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-text-primary">Invoices</h3>
              <span className="text-sm text-text-secondary">
                {subscriptionInvoices.length} total
              </span>
            </div>

            {subscriptionInvoices.length === 0 ? (
              <div className="text-center py-6">
                <p className="text-text-secondary mb-3">No invoices yet</p>
                <Button
                  onClick={handleGenerateInvoice}
                  disabled={isGeneratingInvoice || subscription.status !== 'active'}
                  variant="outline"
                  size="sm"
                >
                  Generate First Invoice
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {subscriptionInvoices.map((invoice) => (
                  <div
                    key={invoice.id}
                    className="flex items-center justify-between p-3 bg-surface rounded-lg cursor-pointer hover:bg-surface-alt transition-colors"
                    onClick={() => handleViewInvoice(invoice.id)}
                  >
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <Badge variant={invoice.status === 'paid' ? 'success' : invoice.status === 'sent' ? 'neutral' : 'warn'}>
                          {invoice.status}
                        </Badge>
                        <span className="text-sm text-text-secondary">
                          {formatDate(invoice.issuedDate)}
                        </span>
                      </div>
                      <p className="text-text-primary font-medium">
                        {formatCurrency(invoice.amount)}
                      </p>
                    </div>
                    
                    <div className="text-right text-sm">
                      <p className="text-text-secondary">
                        {invoice.totalPaid > 0 && `${formatCurrency(invoice.totalPaid)} paid`}
                      </p>
                      {invoice.totalPending > 0 && (
                        <p className="text-text-secondary">
                          {formatCurrency(invoice.totalPending)} pending
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>

        {/* Demo Actions */}
        {subscriptionInvoices.length > 0 && (
          <Card>
            <div className="p-4 space-y-3">
              <h3 className="font-semibold text-text-primary">Demo Actions</h3>
              <p className="text-sm text-text-secondary">
                Try these actions to see the subscription in action
              </p>
              
              <div className="space-y-2">
                {subscriptionInvoices
                  .filter(inv => inv.status === 'draft')
                  .map((invoice) => (
                    <Button
                      key={invoice.id}
                      onClick={() => handleRunBilling(invoice.id)}
                      disabled={isRunningBilling}
                      variant="secondary"
                      className="w-full"
                      data-testid="btn-run-billing"
                    >
                      {isRunningBilling ? 'Processing...' : `Run Billing for ${formatCurrency(invoice.amount)}`}
                    </Button>
                  ))}
              </div>
            </div>
          </Card>
        )}

        {error && (
          <div className="p-3 rounded-xl bg-red-500/20 text-red-400 border border-red-500/30">
            <p className="text-sm">{error}</p>
          </div>
        )}

        <div className="text-center">
          <Button
            variant="outline"
            onClick={() => router.push('/subscriptions')}
            className="w-full"
          >
            Back to Subscriptions
          </Button>
        </div>
      </div>
    </PhoneShell>
  );
}
