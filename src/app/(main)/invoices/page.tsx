'use client';

import * as React from 'react';
import { Button } from "@/components/ui/button";
import { Header } from "@/components/ui/header";
import { PlusCircle } from 'lucide-react';
import Link from "next/link";
import { useAuth } from '@/contexts/auth-context';
import { getInvoices } from '@/app/actions/invoices';
import type { Invoice } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { InvoiceTable } from '@/components/invoices/invoice-table';
import { useInvoiceColumns } from '@/components/invoices/columns';
import { Loader2 } from 'lucide-react';

export default function InvoicesPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const columns = useInvoiceColumns();
  
  const [invoices, setInvoices] = React.useState<Invoice[]>([]);
  const [status, setStatus] = React.useState<'loading' | 'ready'>('loading');

  React.useEffect(() => {
    async function fetchInvoices() {
      if (user) {
        try {
          setStatus('loading');
          const invoicesData = await getInvoices(user.uid);
          setInvoices(invoicesData);
          setStatus('ready');
        } catch (error) {
          console.error("Failed to fetch invoices:", error);
          toast({ title: "Error", description: "Could not load invoices.", variant: "destructive" });
        }
      }
    }

    fetchInvoices();
  }, [user, toast]);

  if (status === 'loading') {
    return (
      <div className="flex min-h-[calc(100vh-200px)] w-full flex-col items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Loading invoices...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Header
        title="Invoices"
        description="Manage and track all your invoices."
        actions={
          <Link href="/invoices/new" passHref>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" />
              Add Invoice
            </Button>
          </Link>
        }
      />
      
      {invoices.length === 0 ? (
        <div className="flex min-h-[calc(100vh-300px)] items-center justify-center">
          <div className="text-center">
            <h3 className="text-lg font-semibold">No invoices yet</h3>
            <p className="mt-1 text-muted-foreground">
              Create your first invoice to get started.
            </p>
            <Link href="/invoices/new" passHref>
              <Button className="mt-4">
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Invoice
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        <InvoiceTable columns={columns} data={invoices} />
      )}
    </div>
  );
}