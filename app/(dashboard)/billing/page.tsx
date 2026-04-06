'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { IInvoice } from '@/types';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { formatCurrency } from '@/lib/gst';
import { formatDate } from '@/lib/utils';
import { Plus, FileText, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';

const STATUS_COLORS: Record<string, 'gray' | 'blue' | 'green'> = {
  draft: 'gray',
  sent: 'blue',
  paid: 'green',
};

export default function BillingPage() {
  const [invoices, setInvoices] = useState<IInvoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 15;

  const fetchData = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (search) params.set('search', search);
    if (statusFilter) params.set('status', statusFilter);
    fetch(`/api/invoice?${params}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.success) {
          setInvoices(d.data);
          setTotal(d.total ?? d.data.length);
        }
      })
      .catch(() => toast.error('Failed to load invoices'))
      .finally(() => setLoading(false));
  }, [page, search, statusFilter]);

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const totalPages = Math.ceil(total / limit);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Billing / Invoices</h1>
          <p className="page-subtitle">{total} total invoices</p>
        </div>
        <Link href="/billing/new">
          <Button leftIcon={<Plus size={15} />}>New Invoice</Button>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="flex-1">
          <Input
            placeholder="Search by invoice # or customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            leftIcon={<Search size={14} />}
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border border-slate-200 dark:border-slate-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 min-w-[140px]"
        >
          <option value="">All Status</option>
          <option value="draft">Draft</option>
          <option value="sent">Sent</option>
          <option value="paid">Paid</option>
        </select>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 overflow-hidden">
        {loading ? (
          <LoadingSpinner fullPage />
        ) : invoices.length === 0 ? (
          <div className="py-16 text-center">
            <FileText size={40} className="mx-auto text-slate-300 mb-3" />
            <p className="text-slate-500">{search || statusFilter ? 'No invoices match your filters' : 'No invoices yet'}</p>
            {!search && !statusFilter && (
              <Link href="/billing/new" className="mt-3 inline-block text-brand-600 hover:underline text-sm">
                Create first invoice
              </Link>
            )}
          </div>
        ) : (
          <>
            <table className="w-full">
              <thead className="bg-slate-50 dark:bg-slate-700/50 border-b border-slate-100 dark:border-slate-700">
                <tr>
                  <th className="table-header">Invoice #</th>
                  <th className="table-header">Date</th>
                  <th className="table-header">Customer</th>
                  <th className="table-header">Items</th>
                  <th className="table-header text-right">Grand Total</th>
                  <th className="table-header">Status</th>
                  <th className="table-header"></th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv) => (
                  <tr key={inv._id} className="table-row">
                    <td className="table-cell">
                      <span className="text-xs font-mono font-semibold text-brand-600 dark:text-brand-400">
                        {inv.invoiceNumber}
                      </span>
                    </td>
                    <td className="table-cell text-slate-500">{formatDate(inv.date)}</td>
                    <td className="table-cell font-medium text-slate-900 dark:text-white">{inv.customerName}</td>
                    <td className="table-cell text-slate-500">{inv.items?.length ?? 0} items</td>
                    <td className="table-cell text-right font-semibold text-slate-900 dark:text-white">
                      {formatCurrency(inv.grandTotal)}
                    </td>
                    <td className="table-cell">
                      <Badge variant={STATUS_COLORS[inv.status] ?? 'gray'}>{inv.status}</Badge>
                    </td>
                    <td className="table-cell">
                      <Link href={`/billing/${inv._id}`}
                        className="text-xs text-brand-600 dark:text-brand-400 hover:underline font-medium">
                        View
                      </Link>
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
