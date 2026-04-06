import Link from 'next/link';
import { IInvoice } from '@/types';
import { Badge } from '@/components/ui/Badge';
import { formatDate } from '@/lib/utils';
import { formatCurrency } from '@/lib/gst';
import { ExternalLink } from 'lucide-react';

interface RecentInvoicesProps {
  invoices: IInvoice[];
}

const statusVariant: Record<string, 'green' | 'blue' | 'gray'> = {
  paid: 'green',
  sent: 'blue',
  draft: 'gray',
};

export function RecentInvoices({ invoices }: RecentInvoicesProps) {
  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 shadow-sm p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">Recent Invoices</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Latest billing activity</p>
        </div>
        <Link href="/billing" className="text-xs text-brand-600 hover:text-brand-700 font-medium flex items-center gap-1">
          View all <ExternalLink size={12} />
        </Link>
      </div>

      {invoices.length === 0 ? (
        <p className="text-sm text-slate-400 py-4 text-center">No invoices yet</p>
      ) : (
        <div className="space-y-3">
          {invoices.map((inv) => (
            <Link
              key={inv._id}
              href={`/billing/${inv._id}`}
              className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700/50 transition group"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    {inv.invoiceNumber}
                  </span>
                  <Badge variant={statusVariant[inv.status]}>{inv.status}</Badge>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">{inv.customerName} · {formatDate(inv.date)}</p>
              </div>
              <span className="text-sm font-semibold text-slate-900 dark:text-white">
                {formatCurrency(inv.grandTotal)}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
