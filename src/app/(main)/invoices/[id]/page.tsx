'use client';

import * as React from 'react';
import { Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import { getInvoice } from '@/app/actions/invoices';
import type { Invoice } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { InvoiceDetails } from '@/components/invoices/invoice-details';

export default function InvoiceDetailsPage({ params }: { params: { id: string } }) {
  const { user } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  
  const [invoice, setInvoice] = React.useState<Invoice | null>(null);
  const [status, setStatus] = React.useState<'loading' | 'ready' | 'not-found'>('loading');

  React.useEffect(() => {
    async function fetchInvoice() {
      if (user) {
        try {
          setStatus('loading');
          const invoiceData = await getInvoice(params.id, user.uid);
          
          if (invoiceData) {
            setInvoice(invoiceData);
            setStatus('ready');
          } else {
            setStatus('not-found');
          }
        } catch (error) {
          console.error("Failed to fetch invoice:", error);
          toast({ title: "Error", description: "Could not load invoice.", variant: "destructive" });
          setStatus('not-found');
        }
      }
    }

    fetchInvoice();
  }, [user, params.id, toast]);

  if (status === 'loading') {
    return (
      <div className="flex min-h-[calc(100vh-200px)] w-full flex-col items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Loading invoice...</p>
      </div>
    );
  }

  if (status === 'not-found' || !invoice) {
    return (
      <div className="flex min-h-[calc(100vh-200px)] w-full flex-col items-center justify-center bg-background">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Invoice not found</h1>
          <p className="mt-2 text-muted-foreground">
            The invoice you&apos;re looking for doesn&apos;t exist or you don&apos;t have permission to view it.
          </p>
          <button 
            onClick={() => router.push('/invoices')}
            className="mt-4 text-primary hover:underline"
          >
            Back to invoices
          </button>
        </div>
      </div>
    );
  }

  return <InvoiceDetails invoice={invoice} />;
}