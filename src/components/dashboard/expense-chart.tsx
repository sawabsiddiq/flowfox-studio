
'use client';

import * as React from 'react';
import { ModernChartCard } from '@/components/dashboard/modern-chart-card';
import type { Invoice } from '@/lib/types';

interface ExpenseChartProps {
  invoices: Invoice[];
}

export function ExpenseChart({ invoices }: ExpenseChartProps) {
  // Calculate monthly expenses
  const monthlyData = React.useMemo(() => {
    const dataMap: Record<string, number> = {};
    
    invoices.forEach(invoice => {
      const date = new Date(invoice.purchaseDate);
      const monthYear = date.toLocaleString('default', { month: 'short', year: 'numeric' });
      
      if (!dataMap[monthYear]) {
        dataMap[monthYear] = 0;
      }
      
      dataMap[monthYear] += invoice.amount;
    });
    
    // Convert to array and sort by date
    return Object.entries(dataMap)
      .map(([month, total]) => ({ name: month, value: total }))
      .sort((a, b) => {
        const [aMonth, aYear] = a.name.split(' ');
        const [bMonth, bYear] = b.name.split(' ');
        
        if (aYear !== bYear) {
          return parseInt(aYear) - parseInt(bYear);
        }
        
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        return months.indexOf(aMonth) - months.indexOf(bMonth);
      });
  }, [invoices]);

  return (
    <ModernChartCard
      title="Monthly Expenses"
      description="Your spending over time"
      data={monthlyData}
      type="bar"
      color="#10b981"
    />
  );
}
