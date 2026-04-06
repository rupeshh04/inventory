import { cn } from '@/lib/utils';
import { formatCurrency } from '@/lib/gst';
import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: number | string;
  isCurrency?: boolean;
  icon: LucideIcon;
  iconColor: string;
  iconBg: string;
  change?: number;
  changeLabel?: string;
}

export function StatsCard({
  title,
  value,
  isCurrency,
  icon: Icon,
  iconColor,
  iconBg,
  change,
  changeLabel,
}: StatsCardProps) {
  const isPositive = change !== undefined && change >= 0;

  return (
    <div className="stat-card">
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">{title}</p>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1 truncate">
            {isCurrency ? formatCurrency(value as number) : value}
          </p>
          {change !== undefined && (
            <div className={cn('flex items-center gap-1 mt-2 text-xs font-medium', isPositive ? 'text-emerald-600' : 'text-red-500')}>
              {isPositive ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
              <span>{Math.abs(change)}%</span>
              <span className="text-slate-400 font-normal">{changeLabel || 'vs last month'}</span>
            </div>
          )}
        </div>
        <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ml-3', iconBg)}>
          <Icon size={22} className={iconColor} />
        </div>
      </div>
    </div>
  );
}
