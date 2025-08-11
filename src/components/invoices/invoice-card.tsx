import type { Invoice, InvoiceStatus } from '@/lib/types';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { MoreVertical, Copy, Eye, Pencil, Trash2 } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuLabel, DropdownMenuSeparator } from '../ui/dropdown-menu';
import { Button } from '../ui/button';
import { useRouter } from 'next/navigation';

const statusConfig: Record<InvoiceStatus, string> = {
  'not_approved': 'text-status-not-approved bg-status-not-approved/10 border-status-not-approved/20',
  'approved': 'text-status-approved bg-status-approved/10 border-status-approved/20',
  'received': 'text-status-received bg-status-received/10 border-status-received/20',
  'deposited': 'text-status-deposited bg-status-deposited/10 border-status-deposited/20',
  'released': 'text-status-released bg-status-released/10 border-status-released/20',
};

export function InvoiceCard({ invoice }: { invoice: Invoice }) {
  const router = useRouter();
  const formattedAmount = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'AED',
  }).format(invoice.amount);

  return (
    <Card className="w-full" onClick={() => router.push(`/invoices/${invoice.id}`)}>
      <CardContent className="p-4">
        <div className="flex justify-between items-start">
          <div className="flex-grow">
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="outline" className={cn('capitalize', statusConfig[invoice.status])}>
                {invoice.status}
              </Badge>
              <p className="text-sm text-muted-foreground">{invoice.invoiceNumber}</p>
            </div>
            <p className="font-semibold text-foreground truncate pr-2">{invoice.description}</p>
            <p className="text-sm text-muted-foreground">{invoice.vendorName}</p>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="-mr-2 -mt-2 h-8 w-8" onClick={(e) => e.stopPropagation()}>
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigator.clipboard.writeText(invoice.id)}>
                    <Copy className="mr-2 h-4 w-4" />
                    Copy ID
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => router.push(`/invoices/${invoice.id}`)}>
                    <Eye className="mr-2 h-4 w-4" />
                    View details
                </DropdownMenuItem>
                <DropdownMenuItem>
                    <Pencil className="mr-2 h-4 w-4" />
                    Edit
                </DropdownMenuItem>
                <DropdownMenuItem className="text-destructive focus:text-destructive">
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardContent>
      <CardFooter className="flex justify-between items-center p-4 pt-0">
         <p className="text-sm text-muted-foreground">{new Date(invoice.purchaseDate).toLocaleDateString()}</p>
        <p className="text-lg font-bold text-foreground">{formattedAmount}</p>
      </CardFooter>
    </Card>
  );
}
