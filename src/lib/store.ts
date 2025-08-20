import { create } from 'zustand';
import { User, Group, Bill, Payment, Participant, Subscription, Invoice, SubscriptionMember, InvoiceMember } from './types';
import { orchestratePayments, instantPayoutToHost } from './payments';
import { nextRunDate, calculateShares } from './subscription-helpers';

interface SplitPayState {
  currentUser: User | null;
  currentGroup: Group | null;
  currentBill: Bill | null;
  payments: Payment[];
  subscriptions: Subscription[];
  invoices: Invoice[];
  subscriptionMembers: SubscriptionMember[];
}

interface SplitPayActions {
  createGroup: (title: string) => Group;
  joinGroupByCode: (code: string) => Group;
  joinGroupNearby: () => Group;
  setMembers: (members: Participant[]) => void;
  createBill: (input: { subtotal?: number; tax?: number; tip?: number; total: number }) => Bill;
  setShares: (shares: Record<string, number>) => void;
  setPayments: (payments: Payment[]) => void;
  runOrchestrator: () => Promise<void>;
  resetFlow: () => void;
  
  // Subscription actions
  createSubscription: (input: {
    name: string;
    amount: number;
    interval: 'weekly' | 'monthly';
    dayOfMonth: number;
    startDate: string;
    groupId: string;
    shareType: 'equal' | 'fixed' | 'percentage';
    shareValue?: number;
    autopay: boolean;
    autopayLimit: number;
  }) => Subscription;
  
  updateSubscription: (id: string, updates: Partial<Subscription>) => void;
  pauseSubscription: (id: string) => void;
  cancelSubscription: (id: string) => void;
  
  // Invoice actions
  generateInvoice: (subscriptionId: string) => Invoice;
  runBilling: (invoiceId: string) => Promise<void>;
  sendReminder: (invoiceId: string, userId: string) => void;
  retryFailedPayment: (invoiceId: string, userId: string) => Promise<void>;
}

type SplitPayStore = SplitPayState & SplitPayActions;

// Demo data
const demoMembers: Participant[] = [
  { id: 'p1', name: 'Alex', method: 'card', autopay: true },
  { id: 'p2', name: 'Sam', method: 'bank', autopay: true },
  { id: 'p3', name: 'Jordan', method: 'wallet', autopay: false }
];

// Demo subscriptions
const demoSubscriptions: Subscription[] = [
  {
    id: 'sub1',
    name: 'Netflix & Chill',
    amount: 15.99,
    interval: 'monthly',
    dayOfMonth: 15,
    startDate: '2024-01-15T00:00:00Z',
    status: 'active',
    groupId: 'g1',
    hostId: 'u1',
    shareType: 'equal',
    autopay: true,
    autopayLimit: 50,
    nextRunDate: '2024-02-15T00:00:00Z',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-15T00:00:00Z'
  },
  {
    id: 'sub2',
    name: 'Weekly Coffee',
    amount: 45.00,
    interval: 'weekly',
    dayOfMonth: 1, // Monday
    startDate: '2024-01-01T00:00:00Z',
    status: 'active',
    groupId: 'g1',
    hostId: 'u1',
    shareType: 'fixed',
    shareValue: 15.00,
    autopay: true,
    autopayLimit: 100,
    nextRunDate: '2024-01-22T00:00:00Z',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-15T00:00:00Z'
  }
];

// Demo invoices
const demoInvoices: Invoice[] = [
  {
    id: 'inv1',
    subscriptionId: 'sub1',
    amount: 15.99,
    status: 'paid',
    dueDate: '2024-01-15T00:00:00Z',
    issuedDate: '2024-01-01T00:00:00Z',
    paidDate: '2024-01-15T00:00:00Z',
    members: [
      {
        id: 'inv1_m1',
        userId: 'p1',
        name: 'Alex',
        shareAmount: 5.33,
        status: 'paid',
        paymentMethod: 'card',
        paidAt: '2024-01-15T00:00:00Z'
      },
      {
        id: 'inv1_m2',
        userId: 'p2',
        name: 'Sam',
        shareAmount: 5.33,
        status: 'paid',
        paymentMethod: 'bank',
        paidAt: '2024-01-15T00:00:00Z'
      },
      {
        id: 'inv1_m3',
        userId: 'p3',
        name: 'Jordan',
        shareAmount: 5.33,
        status: 'paid',
        paymentMethod: 'wallet',
        paidAt: '2024-01-15T00:00:00Z'
      }
    ],
    totalPaid: 15.99,
    totalPending: 0,
    totalFailed: 0
  }
];

export const useSplitPayStore = create<SplitPayStore>((set, get) => ({
  // Initial state
  currentUser: {
    id: 'u1',
    name: 'You',
    autopay: true,
    autopayLimit: 100,
    defaultMethod: 'card'
  },
  currentGroup: {
    id: 'g1',
    title: 'Demo Group',
    members: demoMembers
  },
  currentBill: null,
  payments: [],
  subscriptions: demoSubscriptions,
  invoices: demoInvoices,
  subscriptionMembers: [],

  // Actions
  createGroup: (title: string) => {
    const group: Group = {
      id: `g${Date.now()}`,
      title,
      members: []
    };
    set({ currentGroup: group });
    return group;
  },

  joinGroupByCode: (code: string) => {
    // Simulate joining a demo group
    const group: Group = {
      id: 'g1',
      title: 'Demo Group',
      members: demoMembers
    };
    set({ currentGroup: group });
    return group;
  },

  joinGroupNearby: () => {
    // Simulate joining a nearby group
    const group: Group = {
      id: 'g2',
      title: 'Nearby Group',
      members: demoMembers
    };
    set({ currentGroup: group });
    return group;
  },

  setMembers: (members: Participant[]) => {
    const { currentGroup } = get();
    if (currentGroup) {
      set({
        currentGroup: { ...currentGroup, members }
      });
    }
  },

  createBill: (input) => {
    const bill: Bill = {
      id: `b${Date.now()}`,
      subtotal: input.subtotal || input.total * 0.8,
      tax: input.tax || input.total * 0.08,
      tip: input.tip || input.total * 0.12,
      total: input.total,
      shares: {}
    };
    set({ currentBill: bill });
    return bill;
  },

  setShares: (shares: Record<string, number>) => {
    const { currentBill } = get();
    if (currentBill) {
      set({
        currentBill: { ...currentBill, shares }
      });
    }
  },

  setPayments: (payments: Payment[]) => {
    set({ payments });
  },

  runOrchestrator: async () => {
    const { currentGroup, currentBill } = get();
    if (!currentGroup || !currentBill) return;

    // Run payment orchestration
    const payments = await orchestratePayments(currentGroup, currentBill);
    set({ payments });

    // Simulate payout if any payments succeeded
    const hasPaidPayments = payments.some(p => p.status === 'paid');
    if (hasPaidPayments) {
      await instantPayoutToHost(currentBill.total);
    }
  },

  resetFlow: () => {
    set({
      currentGroup: null,
      currentBill: null,
      payments: []
    });
  },

  // Subscription actions
  createSubscription: (input) => {
    const subscription: Subscription = {
      id: `sub${Date.now()}`,
      name: input.name,
      amount: input.amount,
      interval: input.interval,
      dayOfMonth: input.dayOfMonth,
      startDate: input.startDate,
      status: 'active',
      groupId: input.groupId,
      hostId: 'u1', // Current user
      shareType: input.shareType,
      shareValue: input.shareValue,
      autopay: input.autopay,
      autopayLimit: input.autopayLimit,
      nextRunDate: nextRunDate(input.startDate, input.interval, input.dayOfMonth),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    set(state => ({
      subscriptions: [...state.subscriptions, subscription]
    }));

    return subscription;
  },

  updateSubscription: (id: string, updates: Partial<Subscription>) => {
    set(state => ({
      subscriptions: state.subscriptions.map(sub =>
        sub.id === id ? { ...sub, ...updates, updatedAt: new Date().toISOString() } : sub
      )
    }));
  },

  pauseSubscription: (id: string) => {
    get().updateSubscription(id, { status: 'paused' });
  },

  cancelSubscription: (id: string) => {
    get().updateSubscription(id, { status: 'cancelled' });
  },

  // Invoice actions
  generateInvoice: (subscriptionId: string) => {
    const { subscriptions, currentGroup } = get();
    const subscription = subscriptions.find(sub => sub.id === subscriptionId);
    
    if (!subscription || !currentGroup) {
      throw new Error('Subscription or group not found');
    }

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 7); // Due in 7 days

    const memberCount = currentGroup.members.length;
    const shares = calculateShares(subscription.amount, subscription.shareType, subscription.shareValue, memberCount);

    const invoice: Invoice = {
      id: `inv${Date.now()}`,
      subscriptionId,
      amount: subscription.amount,
      status: 'draft',
      dueDate: dueDate.toISOString(),
      issuedDate: new Date().toISOString(),
      members: currentGroup.members.map((member, index) => ({
        id: `inv_${subscriptionId}_${member.id}`,
        userId: member.id,
        name: member.name,
        shareAmount: shares[`member_${index}`] || 0,
        status: 'pending',
        paymentMethod: member.method
      })),
      totalPaid: 0,
      totalPending: subscription.amount,
      totalFailed: 0
    };

    set(state => ({
      invoices: [...state.invoices, invoice]
    }));

    return invoice;
  },

  runBilling: async (invoiceId: string) => {
    const { invoices, subscriptions } = get();
    const invoice = invoices.find(inv => inv.id === invoiceId);
    
    if (!invoice) {
      throw new Error('Invoice not found');
    }

    const subscription = subscriptions.find(sub => sub.id === invoice.subscriptionId);
    if (!subscription) {
      throw new Error('Subscription not found');
    }

    // Simulate payment processing for each member
    const updatedMembers = invoice.members.map(member => {
      if (member.status === 'pending') {
        // Simulate 80% success rate for card payments
        const isSuccess = Math.random() > 0.2;
        return {
          ...member,
          status: isSuccess ? ('paid' as const) : ('failed' as const),
          paidAt: isSuccess ? new Date().toISOString() : undefined,
          failureReason: isSuccess ? undefined : 'Insufficient funds'
        };
      }
      return member;
    });

    const totalPaid = updatedMembers.filter(m => m.status === 'paid').reduce((sum, m) => sum + m.shareAmount, 0);
    const totalPending = updatedMembers.filter(m => m.status === 'pending').reduce((sum, m) => sum + m.shareAmount, 0);
    const totalFailed = updatedMembers.filter(m => m.status === 'failed').reduce((sum, m) => sum + m.shareAmount, 0);

    const updatedInvoice: Invoice = {
      ...invoice,
      status: totalPending === 0 ? 'paid' : 'sent',
      members: updatedMembers,
      totalPaid,
      totalPending,
      totalFailed
    };

    set(state => ({
      invoices: state.invoices.map(inv =>
        inv.id === invoiceId ? updatedInvoice : inv
      )
    }));

    // Update subscription next run date
    const nextRun = nextRunDate(
      subscription.startDate,
      subscription.interval,
      subscription.dayOfMonth
    );
    get().updateSubscription(subscription.id, { nextRunDate: nextRun });
  },

  sendReminder: (invoiceId: string, userId: string) => {
    // Simulate sending reminder
    console.log(`Sending reminder for invoice ${invoiceId} to user ${userId}`);
  },

  retryFailedPayment: async (invoiceId: string, userId: string) => {
    const { invoices } = get();
    const invoice = invoices.find(inv => inv.id === invoiceId);
    
    if (!invoice) {
      throw new Error('Invoice not found');
    }

    const member = invoice.members.find(m => m.userId === userId);
    if (!member) {
      throw new Error('Member not found');
    }

    // Simulate retry with 60% success rate
    const isSuccess = Math.random() > 0.4;
    const updatedMember = {
      ...member,
      status: isSuccess ? ('paid' as const) : ('failed' as const),
      paidAt: isSuccess ? new Date().toISOString() : undefined,
      failureReason: isSuccess ? undefined : 'Payment declined'
    };

    const updatedMembers = invoice.members.map(m =>
      m.userId === userId ? updatedMember : m
    );

    const totalPaid = updatedMembers.filter(m => m.status === 'paid').reduce((sum, m) => sum + m.shareAmount, 0);
    const totalPending = updatedMembers.filter(m => m.status === 'pending').reduce((sum, m) => sum + m.shareAmount, 0);
    const totalFailed = updatedMembers.filter(m => m.status === 'failed').reduce((sum, m) => sum + m.shareAmount, 0);

    const updatedInvoice: Invoice = {
      ...invoice,
      status: totalPending === 0 ? 'paid' : 'sent',
      members: updatedMembers,
      totalPaid,
      totalPending,
      totalFailed
    };

    set(state => ({
      invoices: state.invoices.map(inv =>
        inv.id === invoiceId ? updatedInvoice : inv
      )
    }));
  }
}));
