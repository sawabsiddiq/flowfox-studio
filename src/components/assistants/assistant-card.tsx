
'use client';

import * as React from 'react';
import type { Assistant } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { User, Wallet, DollarSign, Loader2 } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { AllocateFundsDialog } from './allocate-funds-dialog';

interface AssistantCardProps {
    assistant: Assistant;
    onAllocateFunds: (assistantId: string, amount: number) => Promise<void>;
}

export function AssistantCard({ assistant, onAllocateFunds }: AssistantCardProps) {
    const [isDialogOpen, setIsDialogOpen] = React.useState(false);
    const [isSubmitting, setIsSubmitting] = React.useState(false);

    const handleAllocationSubmit = async (amount: number) => {
        setIsSubmitting(true);
        await onAllocateFunds(assistant.id, amount);
        setIsSubmitting(false);
        setIsDialogOpen(false);
    }

    return (
        <Card>
            <CardHeader className="flex flex-row items-center gap-4">
                 <div className="p-3 rounded-full bg-primary/10">
                    <User className="h-6 w-6 text-primary" />
                 </div>
                 <div>
                    <CardTitle>{assistant.name}</CardTitle>
                    <CardDescription>Assistant</CardDescription>
                </div>
            </CardHeader>
            <CardContent>
                <div className="text-3xl font-bold">
                    {formatCurrency(assistant.balance)}
                </div>
                 <p className="text-xs text-muted-foreground">
                    Current available balance
                </p>
            </CardContent>
            <CardFooter className="flex gap-2">
                <AllocateFundsDialog
                    open={isDialogOpen}
                    onOpenChange={setIsDialogOpen}
                    assistantName={assistant.name}
                    onSubmit={handleAllocationSubmit}
                    isSubmitting={isSubmitting}
                >
                    <Button>
                        <Wallet className="mr-2 h-4 w-4" />
                        Allocate Funds
                    </Button>
                </AllocateFundsDialog>
                <Button variant="outline">View History</Button>
            </CardFooter>
        </Card>
    );
}

