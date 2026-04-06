'use client';

import { useEffect, useState } from 'react';
import { IDashboardStats } from '@/types';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { SalesChart } from '@/components/dashboard/SalesChart';
import { LowStockAlert } from '@/components/dashboard/LowStockAlert';
import { RecentInvoices } from '@/components/dashboard/RecentInvoices';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { IndianRupee, Package, ShoppingBag, FileText, AlertTriangle } from 'lucide-react';

export default function DashboardPage() {
  const [stats, setStats] = useState<IDashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/dashboard')
      .then((r) => r.json())
      .then((d) => {
        if (d.success) setStats(d.data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner fullPage />;
  if (!stats) return <p className="text-slate-500 text-center py-20">Failed to load dashboard</p>;

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatsCard
          title="Total Sales"
          value={stats.totalSales}
          isCurrency
          icon={IndianRupee}
          iconColor="text-brand-600"
          iconBg="bg-brand-50 dark:bg-brand-900/30"
        />
        <StatsCard
          title="Total Purchases"
          value={stats.totalPurchases}
          isCurrency
          icon={ShoppingBag}
          iconColor="text-emerald-600"
          iconBg="bg-emerald-50 dark:bg-emerald-900/30"
        />
        <StatsCard
          title="Inventory Value"
          value={stats.inventoryValue}
          isCurrency
          icon={Package}
          iconColor="text-purple-600"
          iconBg="bg-purple-50 dark:bg-purple-900/30"
        />
        <StatsCard
          title="Total Invoices"
          value={stats.totalInvoices}
          icon={FileText}
          iconColor="text-amber-600"
          iconBg="bg-amber-50 dark:bg-amber-900/30"
        />
      </div>

      {/* Low stock banner */}
      {stats.lowStockCount > 0 && (
        <div className="flex items-center gap-3 p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl text-amber-800 dark:text-amber-200">
          <AlertTriangle size={18} className="text-amber-500 flex-shrink-0" />
          <p className="text-sm font-medium">
            <span className="font-bold">{stats.lowStockCount} product{stats.lowStockCount > 1 ? 's' : ''}</span> running low on stock.
            Time to reorder!
          </p>
        </div>
      )}

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <SalesChart data={stats.monthlyRevenue} />
        </div>
        <LowStockAlert products={stats.lowStockProducts} />
      </div>

      {/* Recent Invoices */}
      <RecentInvoices invoices={stats.recentInvoices} />
    </div>
  );
}
