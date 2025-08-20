export type PaymentMethod = 'card' | 'bank' | 'wallet';
export type PaymentStatus = 'pending' | 'authorized' | 'paid' | 'failed';
export type SubscriptionStatus = 'active' | 'paused' | 'cancelled';
export type BillingInterval = 'weekly' | 'monthly';
export type ShareType = 'equal' | 'fixed' | 'percentage';

export interface User {
  id: string;
  name: string;
  autopay: boolean;
  autopayLimit: number;
  defaultMethod: PaymentMethod;
}

export interface Participant {
  id: string;
  name: string;
  method: PaymentMethod;
  autopay: boolean;
}

export interface Group {
  id: string;
  title: string;
  members: Participant[];
}

export interface Bill {
  id: string;
  subtotal: number;
  tax: number;
  tip: number;
  total: number;
  shares: Record<string, number>;
}

export interface Payment {
  userId: string;
  amount: number;
  status: PaymentStatus;
  method: PaymentMethod;
  ref?: string;
}

export interface Subscription {
  id: string;
  name: string;
  amount: number;
  interval: BillingInterval;
  dayOfMonth: number; // 1-31 for monthly, 1-7 for weekly
  startDate: string; // ISO date string
  status: SubscriptionStatus;
  groupId: string;
  hostId: string;
  shareType: ShareType;
  shareValue?: number; // For fixed amount or percentage
  autopay: boolean;
  autopayLimit: number;
  nextRunDate: string; // ISO date string
  createdAt: string;
  updatedAt: string;
}

export interface SubscriptionMember {
  id: string;
  subscriptionId: string;
  userId: string;
  name: string;
  shareAmount: number;
  sharePercentage?: number;
  isActive: boolean;
  joinedAt: string;
}

export interface Invoice {
  id: string;
  subscriptionId: string;
  amount: number;
  status: 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled';
  dueDate: string; // ISO date string
  issuedDate: string; // ISO date string
  paidDate?: string; // ISO date string
  members: InvoiceMember[];
  totalPaid: number;
  totalPending: number;
  totalFailed: number;
}

export interface InvoiceMember {
  id: string;
  userId: string;
  name: string;
  shareAmount: number;
  status: PaymentStatus;
  paymentMethod: PaymentMethod;
  paidAt?: string;
  failureReason?: string;
}
