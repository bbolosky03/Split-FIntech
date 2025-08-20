import { BillingInterval, ShareType } from './types';

/**
 * Calculate the next run date for a subscription
 */
export function nextRunDate(
  startDate: string,
  interval: BillingInterval,
  dayOfMonth: number,
  currentDate?: string
): string {
  const start = new Date(startDate);
  const current = currentDate ? new Date(currentDate) : new Date();
  
  if (current < start) {
    return start.toISOString();
  }

  let nextDate = new Date(start);
  
  if (interval === 'weekly') {
    // For weekly, dayOfMonth represents day of week (1-7, Sunday = 1)
    const targetDay = dayOfMonth === 7 ? 0 : dayOfMonth; // Convert 7 (Saturday) to 0
    
    while (nextDate <= current) {
      nextDate.setDate(nextDate.getDate() + 7);
    }
    
    // Adjust to target day of week
    const currentDay = nextDate.getDay();
    const daysToAdd = (targetDay - currentDay + 7) % 7;
    nextDate.setDate(nextDate.getDate() + daysToAdd);
    
  } else if (interval === 'monthly') {
    // For monthly, dayOfMonth represents day of month (1-31)
    while (nextDate <= current) {
      nextDate.setMonth(nextDate.getMonth() + 1);
    }
    
    // Adjust to target day of month
    const targetDay = Math.min(dayOfMonth, new Date(nextDate.getFullYear(), nextDate.getMonth() + 1, 0).getDate());
    nextDate.setDate(targetDay);
  }
  
  return nextDate.toISOString();
}

/**
 * Calculate member shares based on share type
 */
export function calculateShares(
  totalAmount: number,
  shareType: ShareType,
  shareValue: number | undefined,
  memberCount: number
): Record<string, number> {
  const shares: Record<string, number> = {};
  
  if (shareType === 'equal') {
    const shareAmount = totalAmount / memberCount;
    for (let i = 0; i < memberCount; i++) {
      shares[`member_${i}`] = Math.round(shareAmount * 100) / 100; // Round to 2 decimal places
    }
  } else if (shareType === 'fixed' && shareValue) {
    const remainingAmount = totalAmount - (shareValue * memberCount);
    if (remainingAmount >= 0) {
      for (let i = 0; i < memberCount; i++) {
        shares[`member_${i}`] = shareValue;
      }
    }
  } else if (shareType === 'percentage' && shareValue) {
    const percentage = shareValue / 100;
    for (let i = 0; i < memberCount; i++) {
      shares[`member_${i}`] = Math.round(totalAmount * percentage * 100) / 100;
    }
  }
  
  return shares;
}

/**
 * Format date for display
 */
export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

/**
 * Format currency for display
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(amount);
}

/**
 * Get status color for subscription
 */
export function getSubscriptionStatusColor(status: string): string {
  switch (status) {
    case 'active':
      return 'text-green-500';
    case 'paused':
      return 'text-yellow-500';
    case 'cancelled':
      return 'text-red-500';
    default:
      return 'text-gray-500';
  }
}

/**
 * Get status color for invoice
 */
export function getInvoiceStatusColor(status: string): string {
  switch (status) {
    case 'draft':
      return 'text-gray-500';
    case 'sent':
      return 'text-blue-500';
    case 'paid':
      return 'text-green-500';
    case 'overdue':
      return 'text-red-500';
    case 'cancelled':
      return 'text-gray-400';
    default:
      return 'text-gray-500';
  }
}
