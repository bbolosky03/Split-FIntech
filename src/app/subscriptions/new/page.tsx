"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSplitPayStore } from '@/lib/store';
import PhoneShell from '@/components/PhoneShell';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { BillingInterval, ShareType } from '@/lib/types';

export default function NewSubscriptionPage() {
  const router = useRouter();
  const { currentGroup, createSubscription } = useSplitPayStore();
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    amount: '',
    interval: 'monthly' as BillingInterval,
    dayOfMonth: '15',
    startDate: new Date().toISOString().split('T')[0],
    shareType: 'equal' as ShareType,
    shareValue: '',
    autopay: true,
    autopayLimit: '100'
  });

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!currentGroup) {
      setError('No group selected');
      return;
    }

    if (!formData.name || !formData.amount) {
      setError('Please fill in all required fields');
      return;
    }

    const amount = parseFloat(formData.amount);
    if (isNaN(amount) || amount <= 0) {
      setError('Please enter a valid amount');
      return;
    }

    setIsCreating(true);
    setError(null);

    try {
      const subscription = createSubscription({
        name: formData.name,
        amount,
        interval: formData.interval,
        dayOfMonth: parseInt(formData.dayOfMonth),
        startDate: new Date(formData.startDate).toISOString(),
        groupId: currentGroup.id,
        shareType: formData.shareType,
        shareValue: formData.shareValue ? parseFloat(formData.shareValue) : undefined,
        autopay: formData.autopay,
        autopayLimit: parseFloat(formData.autopayLimit)
      });

      router.push(`/subscriptions/${subscription.id}`);
    } catch (error: any) {
      setError(error.message || 'Failed to create subscription');
    } finally {
      setIsCreating(false);
    }
  };

  if (!currentGroup) {
    return (
      <PhoneShell>
        <div className="text-center">
          <p className="text-text-secondary">No group selected. Please join a group first.</p>
        </div>
      </PhoneShell>
    );
  }

  return (
    <PhoneShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-text-primary">New Subscription</h1>
          <p className="text-text-secondary">Create a recurring bill for {currentGroup.title}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card>
            <div className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-text-primary mb-2">
                  Subscription Name *
                </label>
                <Input
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  placeholder="e.g., Netflix & Chill"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-text-primary mb-2">
                  Total Amount *
                </label>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.amount}
                  onChange={(e) => handleInputChange('amount', e.target.value)}
                  placeholder="0.00"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Interval
                  </label>
                  <select
                    value={formData.interval}
                    onChange={(e) => handleInputChange('interval', e.target.value)}
                    className="w-full h-13 rounded-xl bg-surface-alt border border-border text-text-primary px-4 focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                  >
                    <option value="monthly">Monthly</option>
                    <option value="weekly">Weekly</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    {formData.interval === 'monthly' ? 'Day of Month' : 'Day of Week'}
                  </label>
                  <select
                    value={formData.dayOfMonth}
                    onChange={(e) => handleInputChange('dayOfMonth', e.target.value)}
                    className="w-full h-13 rounded-xl bg-surface-alt border border-border text-text-primary px-4 focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                  >
                    {formData.interval === 'monthly' ? (
                      Array.from({ length: 31 }, (_, i) => i + 1).map(day => (
                        <option key={day} value={day}>{day}</option>
                      ))
                    ) : (
                      [
                        { value: 1, label: 'Sunday' },
                        { value: 2, label: 'Monday' },
                        { value: 3, label: 'Tuesday' },
                        { value: 4, label: 'Wednesday' },
                        { value: 5, label: 'Thursday' },
                        { value: 6, label: 'Friday' },
                        { value: 7, label: 'Saturday' }
                      ].map(day => (
                        <option key={day.value} value={day.value}>{day.label}</option>
                      ))
                    )}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-text-primary mb-2">
                  Start Date
                </label>
                <Input
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => handleInputChange('startDate', e.target.value)}
                  required
                />
              </div>
            </div>
          </Card>

          <Card>
            <div className="p-4 space-y-4">
              <h3 className="font-semibold text-text-primary">How to Split</h3>
              
              <div>
                <label className="block text-sm font-medium text-text-primary mb-2">
                  Split Type
                </label>
                <select
                  value={formData.shareType}
                  onChange={(e) => handleInputChange('shareType', e.target.value)}
                  className="w-full h-13 rounded-xl bg-surface-alt border border-border text-text-primary px-4 focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                >
                  <option value="equal">Equal Split</option>
                  <option value="fixed">Fixed Amount</option>
                  <option value="percentage">Percentage</option>
                </select>
              </div>

              {(formData.shareType === 'fixed' || formData.shareType === 'percentage') && (
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    {formData.shareType === 'fixed' ? 'Amount per person' : 'Percentage per person'}
                  </label>
                  <Input
                    type="number"
                    step={formData.shareType === 'percentage' ? '0.1' : '0.01'}
                    min="0"
                    max={formData.shareType === 'percentage' ? '100' : undefined}
                    value={formData.shareValue}
                    onChange={(e) => handleInputChange('shareValue', e.target.value)}
                    placeholder={formData.shareType === 'percentage' ? '25.0' : '5.00'}
                    required
                  />
                </div>
              )}
            </div>
          </Card>

          <Card>
            <div className="p-4 space-y-4">
              <h3 className="font-semibold text-text-primary">Payment Settings</h3>
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-text-primary">Auto-pay</p>
                  <p className="text-sm text-text-secondary">Automatically charge members</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleInputChange('autopay', !formData.autopay)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    formData.autopay ? 'bg-brand-500' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      formData.autopay ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {formData.autopay && (
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Auto-pay Limit
                  </label>
                  <select
                    value={formData.autopayLimit}
                    onChange={(e) => handleInputChange('autopayLimit', e.target.value)}
                    className="w-full h-13 rounded-xl bg-surface-alt border border-border text-text-primary px-4 focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                  >
                    <option value="25">$25</option>
                    <option value="50">$50</option>
                    <option value="75">$75</option>
                    <option value="100">$100</option>
                    <option value="200">$200</option>
                  </select>
                </div>
              )}
            </div>
          </Card>

          <Card>
            <div className="p-4">
              <h3 className="font-semibold text-text-primary mb-3">Members ({currentGroup.members.length})</h3>
              <div className="space-y-2">
                {currentGroup.members.map((member) => (
                  <div key={member.id} className="flex items-center justify-between p-2 bg-surface rounded-lg">
                    <span className="text-text-primary">{member.name}</span>
                    <Badge variant={member.autopay ? 'success' : 'neutral'}>
                      {member.autopay ? 'Auto-pay ON' : 'Auto-pay OFF'}
                    </Badge>
                  </div>
                ))}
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
              type="submit" 
              className="w-full" 
              disabled={isCreating}
              data-testid="btn-create-subscription"
            >
              {isCreating ? 'Creating...' : 'Create Subscription'}
            </Button>
            
            <Button 
              type="button" 
              variant="outline" 
              className="w-full"
              onClick={() => router.back()}
            >
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </PhoneShell>
  );
}
