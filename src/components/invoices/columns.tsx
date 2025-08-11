'use client';

import { type ColumnDef, FilterFn } from '@tanstack/react-table';
import { MoreHorizontal, ArrowUpDown } from 'lucide-react';

// Define a custom filter function for date ranges
const dateRangeFilter: FilterFn<Invoice> = (row, columnId, value) => {
  const rowDate = new Date(row.getValue(columnId));
  const [startDate, endDate] = value as [Date | null, Date | null];
  
  if (!startDate && !endDate) return true;
  if (!startDate) return rowDate <= endDate!;
  if (!endDate) return rowDate >= startDate!;
  
  return rowDate >= startDate && rowDate <= endDate;
};

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import type { Invoice, InvoiceStatus } from '@/lib/types';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';
import * as React from 'react';
import { ActionsCell } from './actions-cell'; // Import the new component


const statusConfig: Record<InvoiceStatus, string> = {
  'not_approved': 'text-status-not-approved bg-status-not-approved/10 border-status-not-approved/20',
  'approved': 'text-status-approved bg-status-approved/10 border-status-approved/20',
  'received': 'text-status-received bg-status-received/10 border-status-received/20',
  'deposited': 'text-status-deposited bg-status-deposited/10 border-status-deposited/20',
  'released': 'text-status-released bg-status-released/10 border-status-released/20',
};


export const useInvoiceColumns = () => {
  const isMobile = useIsMobile();

  const columns = React.useMemo<ColumnDef<Invoice>[]>(() => [
     {
      id: 'select',
      header: ({ table }) => (
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && 'indeterminate')
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
          className={cn(isMobile ? "hidden" : "")}
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
          className={cn(isMobile ? "hidden" : "")}
        />
      ),
      enableSorting: false,
      enableHiding: isMobile,
    },
    {
      accessorKey: 'invoiceNumber',
      header: 'Invoice #',
    },
    {
      accessorKey: 'description',
      header: 'Description',
      cell: ({ row }) => <div className="max-w-[300px] truncate">{row.original.description}</div>,
    },
    {
      accessorKey: 'vendorName',
      header: 'Vendor',
    },
    {
      accessorKey: 'amount',
      header: ({ column }) => {
        return (
          <div className='text-right'>
            <Button
              variant="ghost"
              onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
              className="p-0"
            >
              Amount
              <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
          </div>
        );
      },
      cell: ({ row }) => {
        const amount = parseFloat(row.getValue('amount'));
        const formatted = new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'AED',
        }).format(amount);

        return <div className="text-right font-medium">{formatted}</div>;
      },
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
          const status = row.getValue('status') as InvoiceStatus;
          return <Badge variant="outline" className={cn("capitalize", statusConfig[status])}>{status}</Badge>;
      }
    },
    {
      accessorKey: 'purchaseDate',
      header: 'Date',
      cell: ({ row }) => new Date(row.original.purchaseDate).toLocaleDateString(),
      filterFn: dateRangeFilter,
    },
    {
      id: 'actions',
      cell: ({ row }) => {
        const invoice = row.original;
        return <ActionsCell invoice={invoice} />;
      },
    },
  ], [isMobile]);

  return columns;
}

// Keep a non-hook version for static usage if needed, but the hook is primary now.
export const columns: ColumnDef<Invoice>[] = [
   {
    id: 'select',
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && 'indeterminate')
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: 'invoiceNumber',
    header: 'Invoice #',
  },
  {
    accessorKey: 'description',
    header: 'Description',
    cell: ({ row }) => <div className="max-w-[300px] truncate">{row.original.description}</div>,
  },
  {
    accessorKey: 'vendorName',
    header: 'Vendor',
  },
  {
    accessorKey: 'amount',
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="text-right w-full p-0 justify-end"
        >
          Amount
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue('amount'));
      const formatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'AED',
      }).format(amount);

      return <div className="text-right font-medium">{formatted}</div>;
    },
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => {
        const status = row.getValue('status') as InvoiceStatus;
        return <Badge variant="outline" className={cn("capitalize", statusConfig[status])}>{status}</Badge>;
    }
  },
  {
    accessorKey: 'purchaseDate',
    header: 'Date',
    cell: ({ row }) => new Date(row.original.purchaseDate).toLocaleDateString(),
    filterFn: dateRangeFilter,
  },
  {
    id: 'actions',
    cell: ({ row }) => {
      const invoice = row.original;
      return <ActionsCell invoice={invoice} />;
    },
  },
  ];
