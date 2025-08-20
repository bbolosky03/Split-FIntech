"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSplitPayStore } from '@/lib/store';
import { useAuth } from '@/hooks/useAuth';
import PhoneShell from '@/components/PhoneShell';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import PlaidLink, { PlaidLinkFallback } from '@/components/plaid/PlaidLink';

export default function PaymentMethodsPage() {
  const router = useRouter();
  const { currentUser } = useSplitPayStore();
  const { user } = useAuth();
  const [autopay, setAutopay] = useState(currentUser?.autopay || false);
  const [defaultMethod, setDefaultMethod] = useState(currentUser?.defaultMethod || 'card');
  const [autopayLimit, setAutopayLimit] = useState(currentUser?.autopayLimit || 100);
  const [showAddCard, setShowAddCard] = useState(false);
  const [cardEmail, setCardEmail] = useState('');
  const [isAddingCard, setIsAddingCard] = useState(false);
  const [bankStatus, setBankStatus] = useState<{
    bank_connected: boolean;
    card_connected: boolean;
    connected_banks: Array<{
      institution_name: string;
      connected_at: string;
    }>;
    loading: boolean;
  }>({
    bank_connected: false,
    card_connected: false,
    connected_banks: [],
    loading: true
  });

  const autopayLimitOptions = [25, 50, 75, 100];

  // Fetch bank connection status
  useEffect(() => {
    const fetchBankStatus = async () => {
      if (!user) return;
      
      try {
        const response = await fetch('/api/user/bank-status');
        if (response.ok) {
          const status = await response.json();
          setBankStatus({
            ...status,
            loading: false
          });
        }
      } catch (error) {
        console.error('Error fetching bank status:', error);
        setBankStatus(prev => ({ ...prev, loading: false }));
      }
    };

    fetchBankStatus();
  }, [user]);

  // Set user email when available
  useEffect(() => {
    if (user?.email) {
      setCardEmail(user.email);
    }
  }, [user]);

  const handleAddCard = async () => {
    if (!cardEmail.trim()) {
      alert('Please enter your email address');
      return;
    }

    setIsAddingCard(true);
    
    try {
      // Create SetupIntent
      const response = await fetch('/api/stripe/setup-intent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ customerEmail: cardEmail }),
      });

      if (!response.ok) {
        throw new Error('Failed to create SetupIntent');
      }

      const { client_secret } = await response.json();

      // For demo purposes, simulate successful card addition
      // In a real app, you would use Stripe Elements to collect card details
      // and confirm the SetupIntent with the client_secret
      
      // Simulate successful card addition
      setBankStatus(prev => ({
        ...prev,
        card_connected: true
      }));
      
      setShowAddCard(false);
      alert('Card added successfully! (Demo mode)');
      
    } catch (error) {
      console.error('Error adding card:', error);
      alert('Failed to add card. Please try again.');
    } finally {
      setIsAddingCard(false);
    }
  };

  const handlePlaidSuccess = async (publicToken: string, metadata: any) => {
    try {
      // Exchange public token for access token
      const response = await fetch('/api/plaid/exchange_public_token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          public_token: publicToken,
          metadata: metadata
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to exchange public token');
      }

      const result = await response.json();
      
      // Update bank status
      setBankStatus(prev => ({
        ...prev,
        bank_connected: true,
        connected_banks: [
          {
            institution_name: result.institution_name || 'Connected Bank',
            connected_at: new Date().toISOString()
          }
        ]
      }));

      alert(`Bank connected successfully! Connected to ${result.institution_name}`);
      
    } catch (error) {
      console.error('Error exchanging public token:', error);
      alert('Failed to complete bank connection. Please try again.');
    }
  };

  const handlePlaidExit = () => {
    console.log('Plaid Link exited');
  };

  return (
    <PhoneShell>
      <div className="space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-text-primary">Payment Settings</h1>
          <h2 className="text-text-secondary">Configure your payment preferences</h2>
        </div>

        <Card>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-text-primary">Auto-pay</h3>
                <p className="text-sm text-text-secondary">Automatically charge your default method</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={autopay}
                  onChange={(e) => setAutopay(e.target.checked)}
                />
                <div className="w-11 h-6 bg-surface-raised peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-brand-500 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-border after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-500"></div>
              </label>
            </div>

            {autopay && (
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Auto-pay Limit
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {autopayLimitOptions.map((limit) => (
                      <button
                        key={limit}
                        onClick={() => setAutopayLimit(limit)}
                        className={`p-2 text-sm rounded-xl border transition-all ${
                          autopayLimit === limit
                            ? 'border-brand-500 bg-brand-500/20 text-brand-400'
                            : 'border-border text-text-secondary hover:bg-surface-raised'
                        }`}
                      >
                        ${limit}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Default Payment Method
                  </label>
                  <div className="space-y-2">
                    {(['card', 'bank', 'wallet'] as const).map((method) => (
                      <label key={method} className="flex items-center">
                        <input
                          type="radio"
                          name="defaultMethod"
                          value={method}
                          checked={defaultMethod === method}
                          onChange={(e) => setDefaultMethod(e.target.value as 'card' | 'bank' | 'wallet')}
                          className="mr-2"
                        />
                        <span className="capitalize text-text-primary">{method}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </Card>

        <Card>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-surface rounded-xl border border-border">
              {bankStatus.loading ? (
                <Badge variant="neutral">Loading...</Badge>
              ) : bankStatus.bank_connected ? (
                <div className="flex flex-col space-y-1">
                  <Badge variant="success">Bank Connected ✓</Badge>
                  {bankStatus.connected_banks.length > 0 && (
                    <span className="text-xs text-text-secondary">
                      {bankStatus.connected_banks[0].institution_name}
                    </span>
                  )}
                </div>
              ) : (
                <Badge variant="neutral">No Bank Connected</Badge>
              )}
            </div>
            
            <div className="flex items-center justify-between p-3 bg-surface rounded-xl border border-border">
              {bankStatus.loading ? (
                <Badge variant="neutral">Loading...</Badge>
              ) : bankStatus.card_connected ? (
                <Badge variant="success">Card Added ✓</Badge>
              ) : (
                <Badge variant="neutral">No Card Added</Badge>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              {!bankStatus.bank_connected && (
                <div className="w-full">
                  {/* Use real Plaid Link in production, fallback for demo */}
                  {process.env.NODE_ENV === 'production' ? (
                    <PlaidLink
                      onSuccess={handlePlaidSuccess}
                      onExit={handlePlaidExit}
                      className="w-full"
                    />
                  ) : (
                    <PlaidLinkFallback
                      onSuccess={handlePlaidSuccess}
                      className="w-full"
                    />
                  )}
                </div>
              )}
              
              {!bankStatus.card_connected && (
                <Button
                  variant="outline"
                  onClick={() => setShowAddCard(true)}
                  className="w-full"
                >
                  Add Card
                </Button>
              )}
            </div>
          </div>
        </Card>

        {showAddCard && (
          <Card>
            <div className="space-y-4">
              <h3 className="font-medium text-text-primary">Add Payment Card</h3>
              <p className="text-sm text-text-secondary">
                Enter your email to set up card payments. In a real app, this would use Stripe Elements to securely collect card details.
              </p>
              
              <div className="space-y-3">
                <Input
                  type="email"
                  placeholder="Email address"
                  value={cardEmail}
                  onChange={(e) => setCardEmail(e.target.value)}
                  disabled={isAddingCard}
                />
                
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    onClick={() => setShowAddCard(false)}
                    disabled={isAddingCard}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleAddCard}
                    disabled={isAddingCard || !cardEmail.trim()}
                    className="flex-1"
                  >
                    {isAddingCard ? 'Adding...' : 'Add Card'}
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        )}

        <Button 
          variant="outline"
          className="w-full"
          onClick={() => router.push('/dashboard')}
        >
          Back to Dashboard
        </Button>
      </div>
    </PhoneShell>
  );
}
