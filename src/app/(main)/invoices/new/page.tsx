'use client';

import * as React from 'react';
import { Header } from "@/components/ui/header";
import { ArrowLeft } from 'lucide-react';
import Link from "next/link";
import { useAuth } from '@/contexts/auth-context';
import { addInvoice } from '@/app/actions/invoices';
import type { Invoice, PurchaseType, PaymentMethod } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { InvoiceForm } from '@/components/invoices/invoice-form';
import { useRouter } from 'next/navigation';

export default function NewInvoicePage() {
  const { user } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const handleSubmit = async (values: {
    description: string;
    invoiceNumber: string;
    purchaseType: string;
    purchaseDate: Date;
    paymentMethod: string;
    amount: number;
    vendorName: string;
    facilityName: string;
    notes?: string;
  }) => {
    if (!user) {
      toast({ title: "Error", description: "You must be logged in to create an invoice.", variant: "destructive" });
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // Convert Date to string format for Invoice type
      const invoiceData: Omit<Invoice, 'id' | 'status' | 'userId' | 'createdAt' | 'updatedAt'> = {
        ...values,
        purchaseDate: values.purchaseDate.toISOString().split('T')[0], // Convert to YYYY-MM-DD
        purchaseType: values.purchaseType as PurchaseType,
        paymentMethod: values.paymentMethod as PaymentMethod,
      };
      
      const result = await addInvoice(invoiceData, user.uid);
      
      if (result.success) {
        toast({ title: "Success", description: "Invoice created successfully!" });
        router.push('/invoices');
      } else {
        toast({ title: "Error", description: result.error, variant: "destructive" });
      }
    } catch (error) {
      console.error("Failed to create invoice:", error);
      toast({ title: "Error", description: "Could not create invoice.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <Header
        title="New Invoice"
        description="Create a new invoice for your expenses."
        actions={
          <Link href="/invoices" className="flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to invoices
          </Link>
        }
      />
      
      <InvoiceForm onSubmit={handleSubmit} isSubmitting={isSubmitting} />
    </div>
  );
}