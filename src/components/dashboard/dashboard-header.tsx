'use client';

import { Button } from "@/components/ui/button";
import { PlusCircle, Download } from 'lucide-react';
import Link from "next/link";

interface DashboardHeaderProps {
  title: string;
  description: string;
}

export function DashboardHeader({ title, description }: DashboardHeaderProps) {
  return (
    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        <p className="text-muted-foreground">{description}</p>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm">
          <Download className="mr-2 h-4 w-4" />
          Export
        </Button>
        <Link href="/invoices/new" passHref>
          <Button size="sm">
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Invoice
          </Button>
        </Link>
      </div>
    </div>
  );
}