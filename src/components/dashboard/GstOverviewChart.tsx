'use client';

import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';
import { PurchaseInvoice, SalesInvoice } from '../../types';
import { getMonthYearLabel } from '../../lib/gst';

interface ChartProps {
  purchases: PurchaseInvoice[];
  sales: SalesInvoice[];
}

interface MonthlyData {
  month: string;
  sortBy: string;
  InputGst: number;
  OutputGst: number;
  NetPosition: number;
}

export default function GstOverviewChart({ purchases, sales }: ChartProps) {
  // Aggregate data by month
  const monthlyMap = new Map<string, MonthlyData>();

  // Process all purchases (Input GST)
  purchases.forEach((p) => {
    const label = getMonthYearLabel(p.date);
    const existing = monthlyMap.get(label) || {
      month: label,
      sortBy: p.date.substring(0, 7), // YYYY-MM
      InputGst: 0,
      OutputGst: 0,
      NetPosition: 0
    };
    existing.InputGst = Number((existing.InputGst + p.gstAmount).toFixed(2));
    monthlyMap.set(label, existing);
  });

  // Process all sales (Output GST)
  sales.forEach((s) => {
    const label = getMonthYearLabel(s.date);
    const existing = monthlyMap.get(label) || {
      month: label,
      sortBy: s.date.substring(0, 7), // YYYY-MM
      InputGst: 0,
      OutputGst: 0,
      NetPosition: 0
    };
    existing.OutputGst = Number((existing.OutputGst + s.gstAmount).toFixed(2));
    monthlyMap.set(label, existing);
  });

  // Convert map to array and sort chronologically
  const chartData = Array.from(monthlyMap.values())
    .map(d => ({
      ...d,
      NetPosition: Number((d.OutputGst - d.InputGst).toFixed(2))
    }))
    .sort((a, b) => a.sortBy.localeCompare(b.sortBy));

  if (chartData.length === 0) {
    return (
      <div className="h-64 w-full flex items-center justify-center border border-dashed border-zinc-200 dark:border-zinc-800 rounded-lg text-sm text-zinc-400 dark:text-zinc-500">
        Add invoice data to populate analytics
      </div>
    );
  }

  // Custom tooltips for stunning dark/light compatibility
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="glass border border-zinc-200 dark:border-zinc-800 rounded-xl p-3.5 shadow-xl flex flex-col gap-1.5 text-xs">
          <p className="font-bold text-zinc-900 dark:text-zinc-50 mb-1">{label}</p>
          <div className="flex items-center justify-between gap-8">
            <span className="text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-teal-500" />
              Input GST (Paid)
            </span>
            <span className="font-semibold text-zinc-900 dark:text-zinc-50">₹{payload[0].value.toLocaleString('en-IN')}</span>
          </div>
          <div className="flex items-center justify-between gap-8">
            <span className="text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-indigo-500" />
              Output GST (Collected)
            </span>
            <span className="font-semibold text-zinc-900 dark:text-zinc-50">₹{payload[1].value.toLocaleString('en-IN')}</span>
          </div>
          <div className="border-t border-zinc-100 dark:border-zinc-800/80 pt-1.5 mt-1.5 flex items-center justify-between gap-8">
            <span className="text-zinc-500 dark:text-zinc-400 font-medium">Net Position</span>
            <span className={`font-bold ${payload[2].value >= 0 ? 'text-rose-500' : 'text-emerald-500'}`}>
              {payload[2].value >= 0 ? '+' : ''}₹{payload[2].value.toLocaleString('en-IN')}
            </span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="h-80 w-full select-none">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" opacity={0.5} />
          
          <XAxis 
            dataKey="month" 
            tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          
          <YAxis 
            tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(val) => `₹${val >= 100000 ? `${(val/100000).toFixed(1)}L` : val >= 1000 ? `${(val/1000).toFixed(0)}k` : val}`}
          />
          
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(120, 120, 120, 0.05)' }} />
          
          <Legend 
            verticalAlign="top" 
            height={36} 
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontSize: 12, fill: 'var(--foreground)' }}
          />

          <ReferenceLine y={0} stroke="var(--border)" strokeWidth={1} />
          
          {/* Input GST Bar (Teal) */}
          <Bar 
            dataKey="InputGst" 
            name="Input GST (Paid)" 
            fill="#0d9488" 
            radius={[4, 4, 0, 0]}
            maxBarSize={30}
          />
          
          {/* Output GST Bar (Indigo) */}
          <Bar 
            dataKey="OutputGst" 
            name="Output GST (Collected)" 
            fill="#4f46e5" 
            radius={[4, 4, 0, 0]}
            maxBarSize={30}
          />

          {/* Net Position Bar (Rose/Emerald overlay depending on value) */}
          <Bar 
            dataKey="NetPosition" 
            name="Net Position" 
            fill="#a1a1aa" 
            radius={[4, 4, 0, 0]}
            maxBarSize={8}
            opacity={0.3}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
