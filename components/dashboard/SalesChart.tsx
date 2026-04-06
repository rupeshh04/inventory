'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

interface MonthlyData {
  month: string;
  sales: number;
  purchases: number;
}

interface SalesChartProps {
  data: MonthlyData[];
}

const formatINR = (value: number) =>
  new Intl.NumberFormat('en-IN', { notation: 'compact', maximumFractionDigits: 1 }).format(value);

export function SalesChart({ data }: SalesChartProps) {
  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 shadow-sm p-6">
      <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-1">Revenue Overview</h3>
      <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">Last 6 months sales vs purchases</p>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data} barGap={4} barCategoryGap="25%">
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
          <XAxis
            dataKey="month"
            tick={{ fill: '#94a3b8', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tickFormatter={formatINR}
            tick={{ fill: '#94a3b8', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            formatter={(value: number) =>
              new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(value)
            }
            contentStyle={{
              background: '#1e293b',
              border: 'none',
              borderRadius: '10px',
              color: '#f8fafc',
              fontSize: 13,
            }}
          />
          <Legend
            wrapperStyle={{ fontSize: 13, paddingTop: 16 }}
            formatter={(value) => <span style={{ color: '#64748b' }}>{value}</span>}
          />
          <Bar dataKey="sales" name="Sales" fill="#4361ee" radius={[4, 4, 0, 0]} />
          <Bar dataKey="purchases" name="Purchases" fill="#10b981" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
