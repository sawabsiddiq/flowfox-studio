'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { formatCurrency } from '@/lib/utils';
import { 
  Calendar, 
  CreditCard, 
  Building, 
  Tag, 
  Hash, 
  User, 
  FileText,
  Printer,
  Download,
  Edit,
  ArrowLeft
} from 'lucide-react';
import { format } from 'date-fns';
import type { Invoice, InvoiceStatus } from '@/lib/types';
import Link from 'next/link';

const statusConfig: Record<InvoiceStatus, { variant: 'default' | 'secondary' | 'destructive' | 'outline', label: string }> = {
  'not_approved': { variant: 'outline', label: 'Not Approved' },
  'approved': { variant: 'secondary', label: 'Approved' },
  'received': { variant: 'default', label: 'Received' },
  'deposited': { variant: 'default', label: 'Deposited' },
  'released': { variant: 'default', label: 'Released' },
};

interface InvoiceDetailsProps {
  invoice: Invoice;
}

export function InvoiceDetails({ invoice }: InvoiceDetailsProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <Link href="/invoices" className="flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to invoices
          </Link>
          <h1 className="text-2xl font-bold mt-1">Invoice Details</h1>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Printer className="mr-2 h-4 w-4" />
            Print
          </Button>
          <Button variant="outline" size="sm">
            <Download className="mr-2 h-4 w-4" />
            Download
          </Button>
          <Button size="sm">
            <Edit className="mr-2 h-4 w-4" />
            Edit
          </Button>
        </div>
      </div>

      <Card className="shadow-sm">
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <CardTitle className="text-2xl">Invoice #{invoice.invoiceNumber}</CardTitle>
              <CardDescription className="mt-1">
                Created on {format(new Date((invoice.createdAt as any)?.toDate?.() || invoice.createdAt || new Date()), 'PPP')}
              </CardDescription>
            </div>
            <Badge variant={statusConfig[invoice.status].variant} className="text-sm py-1 px-3">
              {statusConfig[invoice.status].label}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Vendor Information</h3>
              <div className="space-y-2">
                <div className="flex items-start">
                  <Building className="h-5 w-5 text-muted-foreground mt-0.5 mr-3" />
                  <div>
                    <p className="font-medium">{invoice.vendorName}</p>
                    <p className="text-sm text-muted-foreground">Vendor</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <Tag className="h-5 w-5 text-muted-foreground mt-0.5 mr-3" />
                  <div>
                    <p className="font-medium">{invoice.facilityName}</p>
                    <p className="text-sm text-muted-foreground">Facility</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Payment Details</h3>
              <div className="space-y-2">
                <div className="flex items-start">
                  <CreditCard className="h-5 w-5 text-muted-foreground mt-0.5 mr-3" />
                  <div>
                    <p className="font-medium">{formatCurrency(invoice.amount, 'AED')}</p>
                    <p className="text-sm text-muted-foreground">Amount</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <Calendar className="h-5 w-5 text-muted-foreground mt-0.5 mr-3" />
                  <div>
                    <p className="font-medium">{format(new Date(invoice.purchaseDate), 'PPP')}</p>
                    <p className="text-sm text-muted-foreground">Purchase Date</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <Tag className="h-5 w-5 text-muted-foreground mt-0.5 mr-3" />
                  <div>
                    <p className="font-medium">{invoice.paymentMethod}</p>
                    <p className="text-sm text-muted-foreground">Payment Method</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <Separator />

          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Description</h3>
            <p className="text-muted-foreground">{invoice.description}</p>
          </div>

          {invoice.notes && (
            <>
              <Separator />
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Notes</h3>
                <p className="text-muted-foreground">{invoice.notes}</p>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}