'use client';

import * as React from 'react';
import { type Table } from '@tanstack/react-table';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { type PaymentMethod, type InvoiceStatus, type Invoice } from '@/lib/types';
import { Button } from '../ui/button';
import { X, SlidersHorizontal } from 'lucide-react';
import { DateRangePicker } from '../ui/date-range-picker';
import type { DateRange } from 'react-day-picker';
import { useIsMobile } from '@/hooks/use-mobile';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
  SheetClose
} from "@/components/ui/sheet"
import { Label } from '../ui/label';

interface DataTableToolbarProps<TData> {
  table: Table<TData>;
}

const statuses: InvoiceStatus[] = [
  'not_approved',
  'approved',
  'received',
  'deposited',
  'released',
];

export function DataTableToolbar<TData>({ table }: DataTableToolbarProps<TData>) {
  const isFiltered = table.getState().columnFilters.length > 0;
  const isMobile = useIsMobile();

  const vendors = React.useMemo(() => {
    const allVendors = table.getCoreRowModel().rows.map(row => (row.original as Invoice).vendorName);
    return [...new Set(allVendors)].sort();
  }, [table]);

  const onDateChange = React.useCallback(
    (range: DateRange | undefined) => {
      table.getColumn('purchaseDate')?.setFilterValue(range);
    },
    [table]
  );
  
  const handleReset = () => table.resetColumnFilters();

  const filterContent = (
    <>
      <Input
        placeholder="Filter by description..."
        value={
          (table.getColumn('description')?.getFilterValue() as string) ?? ''
        }
        onChange={(event) =>
          table.getColumn('description')?.setFilterValue(event.target.value)
        }
        className="h-9 w-full md:w-[150px] lg:w-[250px]"
      />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 w-full">
        <Select
          value={(table.getColumn('vendorName')?.getFilterValue() as string) ?? 'all'}
          onValueChange={(value) =>
            table.getColumn('vendorName')?.setFilterValue(value === 'all' ? undefined : value)
          }
        >
          <SelectTrigger className="h-9 w-full">
            <SelectValue placeholder="Filter by vendor" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Vendors</SelectItem>
            {vendors.map((vendor) => (
              <SelectItem key={vendor} value={vendor}>
                {vendor}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={(table.getColumn('status')?.getFilterValue() as string) ?? 'all'}
          onValueChange={(value) =>
            table.getColumn('status')?.setFilterValue(value === 'all' ? undefined : value)
          }
        >
          <SelectTrigger className="h-9 w-full">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            {statuses.map((status) => (
              <SelectItem key={status} value={status}>
                {status}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="w-full">
         <DateRangePicker onDateChange={onDateChange} />
      </div>
    </>
  );

  if (isMobile) {
    return (
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="outline" className="w-full justify-start">
            <SlidersHorizontal className="mr-2 h-4 w-4" />
            Filters
          </Button>
        </SheetTrigger>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Filters</SheetTitle>
            <SheetDescription>
              Refine your search for invoices.
            </SheetDescription>
          </SheetHeader>
          <div className="grid gap-4 py-4">
            {filterContent}
          </div>
          <SheetFooter className="sm:justify-start">
             {isFiltered && (
              <Button
                variant="ghost"
                onClick={handleReset}
                className="h-9 px-2 lg:px-3"
              >
                Reset
                <X className="ml-2 h-4 w-4" />
              </Button>
            )}
            <SheetClose asChild>
              <Button type="submit">Apply Filters</Button>
            </SheetClose>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <div className="flex items-center justify-between">
      <div className="flex flex-1 items-center flex-wrap gap-2">
        {filterContent}
        {isFiltered && (
          <Button
            variant="ghost"
            onClick={handleReset}
            className="h-9 px-2 lg:px-3"
          >
            Reset
            <X className="ml-2 h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
}