
'use client';

import * as React from 'react';
import { ModernChartCard } from '@/components/dashboard/modern-chart-card';
import type { Invoice, InvoiceStatus } from '@/lib/types';

interface StatusPieChartProps {
    invoices: Invoice[];
}

export function StatusPieChart({ invoices }: StatusPieChartProps) {
    const chartData = React.useMemo(() => {
        if (!invoices) return [];
        
        const statusCounts = invoices.reduce(
            (acc, invoice) => {
            acc[invoice.status] = (acc[invoice.status] || 0) + 1;
            return acc;
            },
            {} as Record<InvoiceStatus, number>
        );

        return Object.entries(statusCounts).map(([name, value]) => ({
            name,
            value,
        }));

    }, [invoices]);

    return (
        <ModernChartCard
            title="Invoice Status"
            description="Distribution of your invoices by current status"
            data={chartData}
            type="pie"
        />
    );
}
