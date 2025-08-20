"use client";

import { useParams, useRouter } from 'next/navigation';
import { useSplitPayStore } from '@/lib/store';
import PhoneShell from '@/components/PhoneShell';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { formatDate, formatCurrency, getInvoiceStatusColor } from '@/lib/subscription-helpers';
import { useState } from 'react';

export default function InvoiceDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { invoices, subscriptions, sendReminder, retryFailedPayment } = useSplitPayStore();
  
  const subscriptionId = params.id as string;
  const invoiceId = params.invoiceId as string;
  
  const subscription = subscriptions.find(sub => sub.id === subscriptionId);
  const invoice = invoices.find(inv => inv.id === invoiceId);

  const [isRetrying, setIsRetrying] = useState<string | null>(null);
  const [isSendingReminder, setIsSendingReminder] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!subscription || !invoice) {
    return (
      <PhoneShell>
        <div className="text-center">
          <p className="text-text-secondary">Invoice not found</p>
        </div>
      </PhoneShell>
    );
  }

  const handleRetryFailed = async (userId: string) => {
    setIsRetrying(userId);
    setError(null);
    
    try {
      await retryFailedPayment(invoiceId, userId);
      // Refresh the page to show updated status
      window.location.reload();
    } catch (error: any) {
      setError(error.message || 'Failed to retry payment');
    } finally {
      setIsRetrying(null);
    }
  };

  const handleSendReminder = async (userId: string) => {
    setIsSendingReminder(userId);
    setError(null);
    
    try {
      sendReminder(invoiceId, userId);
      // Show success message
      setTimeout(() => {
        setIsSendingReminder(null);
      }, 1000);
    } catch (error: any) {
      setError(error.message || 'Failed to send reminder');
      setIsSendingReminder(null);
    }
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'paid':
        return 'success';
      case 'pending':
        return 'neutral';
      case 'failed':
        return 'danger';
      default:
        return 'neutral';
    }
  };

  const getPaymentMethodIcon = (method: string) => {
    switch (method) {
      case 'card':
        return '💳';
      case 'bank':
        return '🏦';
      case 'wallet':
        return '📱';
      default:
        return '💰';
    }
  };

  return (
    <PhoneShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-text-primary">Invoice Details</h1>
          <p className="text-text-secondary">{subscription.name}</p>
        </div>

        {/* Invoice Summary */}
        <Card>
          <div className="p-4 space-y-4">
            <div className="text-center">
              <p className="text-3xl font-bold text-text-primary">
                {formatCurrency(invoice.amount)}
              </p>
              <Badge variant={getStatusBadgeVariant(invoice.status)}>
                {invoice.status}
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-text-secondary">Issued</p>
                <p className="text-text-primary font-medium">
                  {formatDate(invoice.issuedDate)}
                </p>
              </div>
              <div>
                <p className="text-text-secondary">Due Date</p>
                <p className="text-text-primary font-medium">
                  {formatDate(invoice.dueDate)}
                </p>
              </div>
              {invoice.paidDate && (
                <div>
                  <p className="text-text-secondary">Paid Date</p>
                  <p className="text-text-primary font-medium">
                    {formatDate(invoice.paidDate)}
                  </p>
                </div>
              )}
              <div>
                <p className="text-text-secondary">Members</p>
                <p className="text-text-primary font-medium">
                  {invoice.members.length}
                </p>
              </div>
            </div>

            {/* Payment Summary */}
            <div className="pt-3 border-t border-border">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-sm text-text-secondary">Paid</p>
                  <p className="text-lg font-semibold text-green-500">
                    {formatCurrency(invoice.totalPaid)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-text-secondary">Pending</p>
                  <p className="text-lg font-semibold text-yellow-500">
                    {formatCurrency(invoice.totalPending)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-text-secondary">Failed</p>
                  <p className="text-lg font-semibold text-red-500">
                    {formatCurrency(invoice.totalFailed)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Member Payments */}
        <Card>
          <div className="p-4 space-y-4">
            <h3 className="font-semibold text-text-primary">Member Payments</h3>
            
            <div className="space-y-3">
              {invoice.members.map((member) => (
                <div key={member.id} className="p-3 bg-surface rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <span className="text-lg">{getPaymentMethodIcon(member.paymentMethod)}</span>
                      <span className="font-medium text-text-primary">{member.name}</span>
                    </div>
                    <Badge variant={getStatusBadgeVariant(member.status)}>
                      {member.status}
                    </Badge>
                  </div>
                  
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-text-secondary">
                      Share: {formatCurrency(member.shareAmount)}
                    </span>
                    {member.paidAt && (
                      <span className="text-xs text-text-secondary">
                        Paid {formatDate(member.paidAt)}
                      </span>
                    )}
                  </div>

                  {member.status === 'failed' && member.failureReason && (
                    <div className="mb-3 p-2 bg-red-500/10 rounded text-sm text-red-400">
                      <p className="font-medium">Payment Failed</p>
                      <p>{member.failureReason}</p>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex space-x-2">
                    {member.status === 'failed' && (
                      <Button
                        onClick={() => handleRetryFailed(member.userId)}
                        disabled={isRetrying === member.userId}
                        variant="secondary"
                        size="sm"
                        className="flex-1"
                        data-testid="btn-retry-failed"
                      >
                        {isRetrying === member.userId ? 'Retrying...' : 'Retry Failed'}
                      </Button>
                    )}
                    
                    {member.status === 'pending' && (
                      <Button
                        onClick={() => handleSendReminder(member.userId)}
                        disabled={isSendingReminder === member.userId}
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        data-testid="btn-send-reminder"
                      >
                        {isSendingReminder === member.userId ? 'Sending...' : 'Send Reminder'}
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>

        {/* Demo Actions */}
        <Card>
          <div className="p-4 space-y-3">
            <h3 className="font-semibold text-text-primary">Demo Actions</h3>
            <p className="text-sm text-text-secondary">
              Try these actions to see the invoice in action
            </p>
            
            <div className="space-y-2">
              {invoice.members.some(m => m.status === 'failed') && (
                <Button
                  onClick={() => {
                    const failedMembers = invoice.members.filter(m => m.status === 'failed');
                    failedMembers.forEach(member => handleRetryFailed(member.userId));
                  }}
                  variant="secondary"
                  className="w-full"
                  data-testid="btn-retry-all-failed"
                >
                  Retry All Failed Payments
                </Button>
              )}
              
              {invoice.members.some(m => m.status === 'pending') && (
                <Button
                  onClick={() => {
                    const pendingMembers = invoice.members.filter(m => m.status === 'pending');
                    pendingMembers.forEach(member => handleSendReminder(member.userId));
                  }}
                  variant="outline"
                  className="w-full"
                  data-testid="btn-send-all-reminders"
                >
                  Send Reminders to All Pending
                </Button>
              )}
            </div>
          </div>
        </Card>

        {error && (
          <div className="p-3 rounded-xl bg-red-500/20 text-red-400 border border-red-500/30">
            <p className="text-sm">{error}</p>
          </div>
        )}

        <div className="space-y-3">
          <Button
            onClick={() => router.push(`/subscriptions/${subscriptionId}`)}
            variant="outline"
            className="w-full"
          >
            Back to Subscription
          </Button>
          
          <Button
            onClick={() => router.push('/subscriptions')}
            variant="outline"
            className="w-full"
          >
            All Subscriptions
          </Button>
        </div>
      </div>
    </PhoneShell>
  );
}
