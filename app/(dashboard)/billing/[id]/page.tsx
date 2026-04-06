'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { IInvoice } from '@/types';
import { InvoicePrint } from '@/components/billing/InvoicePrint';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

const STATUS_COLORS: Record<string, 'gray' | 'blue' | 'green'> = {
  draft: 'gray',
  sent: 'blue',
  paid: 'green',
};

const NEXT_STATUS: Record<string, string> = {
  draft: 'sent',
  sent: 'paid',
};

export default function InvoiceDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [invoice, setInvoice] = useState<IInvoice | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    fetch(`/api/invoice/${id}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.success) setInvoice(d.data);
        else setError(d.error ?? 'Invoice not found');
      })
      .catch(() => setError('Failed to load invoice'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleStatusUpdate = async () => {
    if (!invoice || !NEXT_STATUS[invoice.status]) return;
    setUpdating(true);
    try {
      const res = await fetch(`/api/invoice/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: NEXT_STATUS[invoice.status] }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setInvoice(data.data);
      toast.success(`Status updated to ${NEXT_STATUS[invoice.status]}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Update failed');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <LoadingSpinner fullPage />;
  if (error || !invoice) {
    return (
      <div className="py-20 text-center">
        <p className="text-red-500 mb-4">{error || 'Invoice not found'}</p>
        <Button variant="secondary" onClick={() => router.push('/billing')}>Back to Billing</Button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => router.push('/billing')}>
            <ArrowLeft size={15} className="mr-1" /> Back
          </Button>
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">{invoice.invoiceNumber}</h1>
            <div className="flex items-center gap-2 mt-0.5">
              <Badge variant={STATUS_COLORS[invoice.status] ?? 'gray'}>{invoice.status}</Badge>
            </div>
          </div>
        </div>
        {NEXT_STATUS[invoice.status] && (
          <Button
            variant="secondary"
            size="sm"
            loading={updating}
            onClick={handleStatusUpdate}
            leftIcon={<RefreshCw size={14} />}
          >
            Mark as {NEXT_STATUS[invoice.status]}
          </Button>
        )}
      </div>

      <InvoicePrint invoice={invoice} />
    </div>
  );
}
