"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSplitPayStore } from '@/lib/store';
import PhoneShell from '@/components/PhoneShell';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';

export default function BillImportPage() {
  const router = useRouter();
  const { createBill } = useSplitPayStore();
  const [total, setTotal] = useState('');
  const [subtotal, setSubtotal] = useState('');
  const [tax, setTax] = useState('');
  const [tip, setTip] = useState('');

  const handleNext = () => {
    if (!total) return;
    
    const totalAmount = parseFloat(total);
    const subtotalAmount = subtotal ? parseFloat(subtotal) : undefined;
    const taxAmount = tax ? parseFloat(tax) : undefined;
    const tipAmount = tip ? parseFloat(tip) : undefined;

    createBill({
      total: totalAmount,
      subtotal: subtotalAmount,
      tax: taxAmount,
      tip: tipAmount
    });

    router.push('/bill/split');
  };

  return (
    <PhoneShell>
      <div className="space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-text-primary">Import Bill</h1>
          <h2 className="text-text-secondary">Enter the bill details</h2>
        </div>

        <Card>
          <div className="space-y-4">
            <Input
              label="Total Amount"
              type="number"
              placeholder="0.00"
              value={total}
              onChange={(e) => setTotal(e.target.value)}
              required
            />
            
            <Input
              label="Subtotal (optional)"
              type="number"
              placeholder="0.00"
              value={subtotal}
              onChange={(e) => setSubtotal(e.target.value)}
            />
            
            <Input
              label="Tax (optional)"
              type="number"
              placeholder="0.00"
              value={tax}
              onChange={(e) => setTax(e.target.value)}
            />
            
            <Input
              label="Tip (optional)"
              type="number"
              placeholder="0.00"
              value={tip}
              onChange={(e) => setTip(e.target.value)}
            />
          </div>
        </Card>

        <Button 
          className="w-full"
          onClick={handleNext}
          disabled={!total}
          data-testid="btn-import-next"
        >
          Next
        </Button>
      </div>
    </PhoneShell>
  );
}
