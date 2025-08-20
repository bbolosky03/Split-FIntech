"use client";

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

interface PlaidLinkProps {
  onSuccess: (publicToken: string, metadata: any) => void;
  onExit?: () => void;
  onLoad?: () => void;
  disabled?: boolean;
  className?: string;
}

declare global {
  interface Window {
    Plaid: {
      create: (config: any) => any;
    };
  }
}

export default function PlaidLink({ 
  onSuccess, 
  onExit, 
  onLoad, 
  disabled = false,
  className = "" 
}: PlaidLinkProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [linkToken, setLinkToken] = useState<string | null>(null);
  const [plaidLoaded, setPlaidLoaded] = useState(false);

  // Load Plaid script
  useEffect(() => {
    if (typeof window !== 'undefined' && !window.Plaid) {
      const script = document.createElement('script');
      script.src = 'https://cdn.plaid.com/link/v2/stable/link-initialize.js';
      script.onload = () => setPlaidLoaded(true);
      script.onerror = () => console.error('Failed to load Plaid script');
      document.head.appendChild(script);

      return () => {
        document.head.removeChild(script);
      };
    } else if (window.Plaid) {
      setPlaidLoaded(true);
    }
  }, []);

  // Create link token when component mounts
  useEffect(() => {
    const createLinkToken = async () => {
      try {
        const response = await fetch('/api/plaid/link_token', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        if (!response.ok) {
          throw new Error('Failed to create link token');
        }

        const { link_token } = await response.json();
        setLinkToken(link_token);
      } catch (error) {
        console.error('Error creating link token:', error);
      }
    };

    if (plaidLoaded) {
      createLinkToken();
    }
  }, [plaidLoaded]);

  const handlePlaidLink = () => {
    if (!linkToken || !window.Plaid) {
      console.error('Plaid not ready');
      return;
    }

    setIsLoading(true);

    const handler = window.Plaid.create({
      token: linkToken,
      onSuccess: (public_token: string, metadata: any) => {
        setIsLoading(false);
        onSuccess(public_token, metadata);
      },
      onExit: (err: any, metadata: any) => {
        setIsLoading(false);
        if (onExit) onExit();
        if (err) {
          console.error('Plaid Link exit error:', err);
        }
      },
      onLoad: () => {
        if (onLoad) onLoad();
      },
      onEvent: (eventName: string, metadata: any) => {
        console.log('Plaid Link event:', eventName, metadata);
      },
    });

    handler.open();
  };

  if (!plaidLoaded || !linkToken) {
    return (
      <Button disabled className={className}>
        Loading Plaid...
      </Button>
    );
  }

  return (
    <Button
      onClick={handlePlaidLink}
      disabled={disabled || isLoading}
      className={className}
    >
      {isLoading ? 'Connecting...' : 'Connect Bank with Plaid'}
    </Button>
  );
}

// Fallback component for when Plaid is not available
export function PlaidLinkFallback({ 
  onSuccess, 
  className = "" 
}: { 
  onSuccess: (publicToken: string, metadata: any) => void;
  className?: string;
}) {
  const [isConnecting, setIsConnecting] = useState(false);

  const handleDemoConnect = async () => {
    setIsConnecting(true);
    
    try {
      // Simulate Plaid connection for demo purposes
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Call onSuccess with demo data
      onSuccess('demo_public_token', {
        institution: {
          name: 'Demo Bank',
          institution_id: 'demo_ins_123'
        },
        accounts: [
          {
            id: 'demo_acc_1',
            name: 'Checking Account',
            mask: '1234'
          }
        ]
      });
    } catch (error) {
      console.error('Demo connection error:', error);
    } finally {
      setIsConnecting(false);
    }
  };

  return (
    <Button
      onClick={handleDemoConnect}
      disabled={isConnecting}
      className={className}
    >
      {isConnecting ? 'Connecting...' : 'Connect Bank (Demo Mode)'}
    </Button>
  );
}
