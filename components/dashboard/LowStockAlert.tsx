import Link from 'next/link';
import { AlertTriangle, ExternalLink } from 'lucide-react';
import { IProduct } from '@/types';
import { Badge } from '@/components/ui/Badge';

interface LowStockAlertProps {
  products: IProduct[];
}

export function LowStockAlert({ products }: LowStockAlertProps) {
  if (!products.length) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 shadow-sm p-6">
        <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-1">Low Stock Alerts</h3>
        <p className="text-sm text-emerald-500 mt-4 flex items-center gap-2">
          <span className="w-2 h-2 bg-emerald-500 rounded-full" />
          All products are sufficiently stocked
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 shadow-sm p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">Low Stock Alerts</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{products.length} items need restocking</p>
        </div>
        <AlertTriangle size={20} className="text-amber-500" />
      </div>

      <div className="space-y-3">
        {products.slice(0, 6).map((product) => (
          <div key={product._id} className="flex items-center gap-3">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">{product.name}</p>
              <p className="text-xs text-slate-400">
                {typeof product.category === 'object' ? (product.category as { name: string }).name : ''}
              </p>
            </div>
            <Badge variant={product.quantity === 0 ? 'red' : 'yellow'}>
              {product.quantity === 0 ? 'Out of stock' : `${product.quantity} left`}
            </Badge>
          </div>
        ))}
      </div>

      {products.length > 0 && (
        <Link
          href="/products?lowStock=true"
          className="mt-4 flex items-center gap-1.5 text-xs text-brand-600 hover:text-brand-700 font-medium"
        >
          View all low stock <ExternalLink size={12} />
        </Link>
      )}
    </div>
  );
}
