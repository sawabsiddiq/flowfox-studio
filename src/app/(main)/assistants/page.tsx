
'use client';

import * as React from 'react';
import { PageHeader } from "@/components/common/page-header";
import { Button } from '@/components/ui/button';
import { PlusCircle, Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/auth-context';
import { getSettings, saveSetupData } from '@/app/actions/settings';
import type { Assistant } from '@/lib/types';
import { AssistantCard } from '@/components/assistants/assistant-card';
import { useToast } from '@/hooks/use-toast';
import { allocateFunds } from '@/app/actions/assistants';


export default function AssistantsPage() {
    const { user } = useAuth();
    const [assistants, setAssistants] = React.useState<Assistant[]>([]);
    const [loading, setLoading] = React.useState(true);
    const { toast } = useToast();

    const fetchAssistants = React.useCallback(async () => {
        if (user) {
            try {
                setLoading(true);
                const settings = await getSettings(user.uid);
                if (settings && settings.assistants) {
                    setAssistants(settings.assistants);
                }
            } catch (error) {
                console.error("Failed to fetch assistants:", error);
                toast({ title: "Error", description: "Could not load assistants.", variant: "destructive" });
            } finally {
                setLoading(false);
            }
        }
    }, [user, toast]);

    React.useEffect(() => {
        fetchAssistants();
    }, [fetchAssistants]);

    const handleFundAllocation = async (assistantId: string, amount: number) => {
        if (!user) return;
        try {
            await allocateFunds(user.uid, assistantId, amount);
            toast({ title: "Success", description: "Funds allocated successfully." });
            await fetchAssistants(); // Refresh data
        } catch (error) {
            console.error("Failed to allocate funds:", error);
            toast({ title: "Error", description: "Could not allocate funds.", variant: "destructive" });
        }
    };


    if (loading) {
        return (
             <>
                <PageHeader
                    title="Assistants' Funds"
                    description="Manage funds allocated to your assistants and track their expenses."
                />
                <div className="flex items-center justify-center min-h-[400px]">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            </>
        )
    }

    return (
        <>
            <PageHeader
                title="Assistants' Funds"
                description="Manage funds allocated to your assistants and track their expenses."
            >
                {/* <Button>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add Assistant
                </Button> */}
            </PageHeader>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {assistants.map(assistant => (
                    <AssistantCard 
                        key={assistant.id} 
                        assistant={assistant}
                        onAllocateFunds={handleFundAllocation}
                    />
                ))}
            </div>

            {assistants.length === 0 && !loading && (
                <div className="text-center text-muted-foreground py-10">
                    No assistants found. You can add assistants in the Settings page.
                </div>
            )}
        </>
    );
}
