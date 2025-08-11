
'use client'

import * as React from 'react';
import type { Invoice } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import Link from 'next/link';
import { Leaf, Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/auth-context';
import { getInvoices } from '@/app/actions/invoices';

interface RecentInvoicesProps {
    invoices: Invoice[];
}

export function RecentInvoices({ invoices }: RecentInvoicesProps) {
    
    const recentInvoices = React.useMemo(() => {
        return invoices.slice(0, 5);
    }, [invoices]);

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle>Recent Transactions</CardTitle>
        <CardDescription>A list of the last 5 transactions.</CardDescription>
      </CardHeader>
      <CardContent>
        {recentInvoices.length === 0 ? (
            <div className="flex justify-center items-center h-40">
                <p className="text-muted-foreground">No transactions yet.</p>
            </div>
        ) : (
            <div className="space-y-4">
            {recentInvoices.map((invoice) => (
                <Link href={`/invoices/${invoice.id}`} key={invoice.id} passHref>
                <div className="flex items-center p-2 -m-2 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer">
                    <Avatar className="h-10 w-10 border bg-background">
                    <div className="flex items-center justify-center h-full w-full">
                        <Leaf className="h-5 w-5 text-primary" />
                    </div>
                    <AvatarFallback>{invoice.vendorName.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="ml-4 space-y-1">
                    <p className="text-sm font-medium leading-none">{invoice.vendorName}</p>
                    <p className="text-sm text-muted-foreground">{invoice.description}</p>
                    </div>
                    <div className="ml-auto font-medium text-right">
                    <p>+ {invoice.amount.toFixed(2)} AED</p>
                    <p className="text-xs text-muted-foreground">{new Date(invoice.purchaseDate).toLocaleDateString()}</p>
                    </div>
                </div>
                </Link>
            ))}
            </div>
        )}
      </CardContent>
    </Card>
  );
}
