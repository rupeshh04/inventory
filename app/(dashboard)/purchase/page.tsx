'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { IPurchase } from '@/types';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { formatCurrency } from '@/lib/gst';
import { formatDate } from '@/lib/utils';
import { Plus, ShoppingCart, ChevronLeft, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';

const STATUS_COLORS: Record<string, 'yellow' | 'green'> = {
  pending: 'yellow',
  paid: 'green',
};

export default function PurchasePage() {
  const [purchases, setPurchases] = useState<IPurchase[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 15;

  const fetchData = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: String(limit) });
    fetch(`/api/purchase?${params}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.success) {
          setPurchases(d.data);
          setTotal(d.total ?? d.data.length);
        }
      })
      .catch(() => toast.error('Failed to load purchases'))
      .finally(() => setLoading(false));
  }, [page]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const totalPages = Math.ceil(total / limit);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Purchases</h1>
          <p className="page-subtitle">{total} total records</p>
        </div>
        <Link href="/purchase/new">
          <Button leftIcon={<Plus size={15} />}>New Purchase</Button>
        </Link>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 overflow-hidden">
        {loading ? (
          <LoadingSpinner fullPage />
        ) : purchases.length === 0 ? (
          <div className="py-16 text-center">
            <ShoppingCart size={40} className="mx-auto text-slate-300 mb-3" />
            <p className="text-slate-500">No purchases yet</p>
            <Link href="/purchase/new" className="mt-3 inline-block text-brand-600 hover:underline text-sm">
              Create first purchase
            </Link>
          </div>
        ) : (
          <>
            <table className="w-full">
              <thead className="bg-slate-50 dark:bg-slate-700/50 border-b border-slate-100 dark:border-slate-700">
                <tr>
                  <th className="table-header">Purchase #</th>
                  <th className="table-header">Date</th>
                  <th className="table-header">Supplier</th>
                  <th className="table-header">Supplier Invoice</th>
                  <th className="table-header">Items</th>
                  <th className="table-header text-right">Grand Total</th>
                  <th className="table-header">Payment</th>
                </tr>
              </thead>
              <tbody>
                {purchases.map((p) => (
                  <tr key={p._id} className="table-row">
                    <td className="table-cell">
                      <span className="text-xs font-mono font-semibold text-brand-600 dark:text-brand-400">
                        {p.purchaseNumber}
                      </span>
                    </td>
                    <td className="table-cell text-slate-500">{formatDate(p.date)}</td>
                    <td className="table-cell font-medium text-slate-900 dark:text-white">{p.supplierName}</td>
                    <td className="table-cell text-slate-500">{p.supplierInvoiceNumber || '—'}</td>
                    <td className="table-cell text-slate-500">{p.items?.length ?? 0} items</td>
                    <td className="table-cell text-right font-semibold text-slate-900 dark:text-white">
                      {formatCurrency(p.grandTotal)}
                    </td>
                    <td className="table-cell">
                      <Badge variant={STATUS_COLORS[p.paymentStatus] ?? 'gray'}>
                        {p.paymentStatus}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {totalPages > 1 && (
              <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100 dark:border-slate-700">
                <p className="text-xs text-slate-500">
                  Page {page} of {totalPages}
                </p>
                <div className="flex gap-1">
                  <Button variant="ghost" size="sm" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>
                    <ChevronLeft size={14} />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}>
                    <ChevronRight size={14} />
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
