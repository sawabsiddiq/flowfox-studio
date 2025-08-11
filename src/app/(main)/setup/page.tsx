
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { ArrowLeft, Building, Landmark, Loader2, Wallet, UserPlus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { saveSetupData } from '@/app/actions/settings';
import type { SettingsData } from '@/app/actions/settings';
import { useAuth } from '@/contexts/auth-context';
import { useToast } from '@/hooks/use-toast';
import { v4 as uuidv4 } from 'uuid';

const totalSteps = 4;

type FormData = Omit<SettingsData, 'userId' | 'createdAt'>;

const initialFormData: FormData = {
  companyName: '',
  currency: 'AED',
  pettyCashBalance: 0,
  pendingReimbursements: 0,
  awaitingVendorPayment: 0,
  creditCardPending: 0,
  assistants: [],
};

export default function SetupPage() {
  const [step, setStep] = React.useState(1);
  const [isLoading, setIsLoading] = React.useState(false);
  const { user } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [formData, setFormData] = React.useState<FormData>(initialFormData);

  // Effect to add default assistant only once on mount
  React.useEffect(() => {
    // Only add the default assistant if the assistants array is empty
    setFormData(prev => {
      if (prev.assistants.length === 0) {
        return {
          ...prev,
          assistants: [{ id: uuidv4(), name: 'Nandakumar', balance: 0 }]
        };
      }
      return prev;
    });
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value, type } = e.target;
    if (type === 'number') {
      const numericValue = value === '' ? 0 : parseFloat(value);
      setFormData(prev => ({
        ...prev,
        [id]: isNaN(numericValue) ? 0 : numericValue
      }));
    } else {
       setFormData(prev => ({ ...prev, [id]: value }));
    }
  };
  
  const handleAssistantChange = (id: string, field: 'name' | 'balance', value: string | number) => {
    let finalValue: string | number = value;
    if (field === 'balance') {
      if (typeof value === 'string') {
        finalValue = value === '' ? 0 : parseFloat(value);
        if (isNaN(finalValue as number)) {
            finalValue = 0;
        }
      }
    }
    setFormData(prev => ({
      ...prev,
      assistants: prev.assistants.map(a => a.id === id ? { ...a, [field]: finalValue } : a)
    }));
  };

  const handleSelectChange = (value: string) => {
    setFormData(prev => ({ ...prev, currency: value }));
  };

  const handleFinish = async () => {
    if (!user) {
        toast({ title: "Error", description: "You must be logged in to complete the setup.", variant: "destructive" });
        return;
    }
    
    // Validate required fields
    if (!formData.companyName.trim()) {
      toast({ title: "Error", description: "Company name is required.", variant: "destructive" });
      return;
    }
    
    // Validate assistants
    if (formData.assistants.some(assistant => !assistant.name.trim())) {
      toast({ title: "Error", description: "All assistants must have a name.", variant: "destructive" });
      return;
    }
    
    console.log('Setup: Finishing setup for user:', user.uid);
    console.log('Setup: Data to save:', JSON.stringify(formData, null, 2));
    setIsLoading(true);
    
    const result = await saveSetupData(formData, user.uid);
    console.log('Setup: Save result:', result);

    if (result.success) {
      toast({ title: "Setup Complete!", description: "Your initial settings have been saved." });
      console.log('Setup: Redirecting to dashboard');
      // Use replace instead of push to avoid history issues
      router.replace('/');
    } else {
      toast({ title: "Error Saving Settings", description: result.error, variant: "destructive", duration: 10000 });
    }
    setIsLoading(false);
  };


  const progress = (step / totalSteps) * 100;

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-2xl shadow-lg">
        <CardHeader>
          <div className="flex items-center gap-4">
              {step > 1 && (
                  <Button variant="ghost" size="icon" onClick={() => setStep(step - 1)} disabled={isLoading}>
                      <ArrowLeft className="h-4 w-4" />
                  </Button>
              )}
              <div>
                  <CardTitle>Welcome to FlowFox!</CardTitle>
                  <CardDescription>Let&apos;s get your account set up in just a few steps.</CardDescription>
              </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-8 pt-2">
          <Progress value={progress} className="w-full" />
          
          {step === 1 && (
            <div className="space-y-4 animate-in fade-in-0 duration-500 p-4">
              <div className="flex items-center gap-4 mb-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                      <Building className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold">Company Information</h3>
              </div>
              <div className="space-y-2">
                <Label htmlFor="companyName">Company Name</Label>
                <Input
                  id="companyName"
                  placeholder="e.g. Acme Inc."
                  value={formData.companyName}
                  onChange={handleChange}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="currency">Primary Currency</Label>
                <Select onValueChange={handleSelectChange} value={formData.currency}>
                  <SelectTrigger id="currency">
                    <SelectValue placeholder="Select a currency" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="AED">AED - UAE Dirham</SelectItem>
                    <SelectItem value="USD">USD - US Dollar</SelectItem>
                    <SelectItem value="EUR">EUR - Euro</SelectItem>
                    <SelectItem value="GBP">GBP - British Pound</SelectItem>
                    <SelectItem value="INR">INR - Indian Rupee</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6 animate-in fade-in-0 duration-500 p-4">
              <div className="flex items-center gap-4 mb-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                      <UserPlus className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold">Add Your First Assistant</h3>
              </div>
              <div className="space-y-2">
                <Label htmlFor="assistantName">Assistant&apos;s Name</Label>
                <Input
                  id="assistantName"
                  placeholder="e.g. Nandakumar"
                  value={formData.assistants[0]?.name ?? ''}
                  onChange={(e) => handleAssistantChange(formData.assistants[0].id, 'name', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="assistantBalance">Initial Balance for Assistant</Label>
                <Input
                    id="assistantBalance"
                    type="number"
                    placeholder="e.g. 500.00"
                    value={formData.assistants[0]?.balance ?? 0}
                    onChange={(e) => handleAssistantChange(formData.assistants[0].id, 'balance', e.target.value)}
                />
              </div>
            </div>
          )}

          {step === 3 && (
              <div className="space-y-6 animate-in fade-in-0 duration-500 p-4">
                  <div className="flex items-center gap-4 mb-6">
                      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                          <Wallet className="h-6 w-6 text-primary" />
                      </div>
                      <h3 className="text-xl font-semibold">Petty Cash</h3>
                  </div>
                  <div className="space-y-2">
                      <Label htmlFor="pettyCashBalance">Current Petty Cash</Label>
                      <Input
                          id="pettyCashBalance"
                          type="number"
                          placeholder="e.g. 1500.00"
                          value={formData.pettyCashBalance}
                          onChange={handleChange}
                      />
                  </div>
              </div>
          )}

          {step === 4 && (
              <div className="space-y-6 animate-in fade-in-0 duration-500 p-4">
                  <div className="flex items-center gap-4 mb-6">
                      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                          <Landmark className="h-6 w-6 text-primary" />
                      </div>
                      <h3 className="text-xl font-semibold">Opening Financials</h3>
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                          <Label htmlFor="pendingReimbursements">Pending Reimbursements</Label>
                          <Input
                              id="pendingReimbursements"
                              type="number"
                              placeholder="e.g. 2500.00"
                              value={formData.pendingReimbursements}
                              onChange={handleChange}
                          />
                      </div>
                      <div className="space-y-2">
                          <Label htmlFor="awaitingVendorPayment">Awaiting Vendor Payment</Label>
                          <Input
                              id="awaitingVendorPayment"
                              type="number"
                              placeholder="e.g. 550.00"
                              value={formData.awaitingVendorPayment}
                              onChange={handleChange}
                          />
                      </div>
                      <div className="space-y-2">
                          <Label htmlFor="creditCardPending">Credit Cards Pending Deposit</Label>
                          <Input
                              id="creditCardPending"
                              type="number"
                              placeholder="e.g. 1200.00"
                              value={formData.creditCardPending}
                              onChange={handleChange}
                          />
                      </div>
                  </div>
              </div>
          )}

        </CardContent>
        <CardFooter className="flex-col items-start gap-4">
          <div className="flex justify-end w-full gap-2">
              {step < totalSteps ? (
              <Button onClick={() => setStep(step + 1)}>
                  Next
              </Button>
              ) : (
              <Button onClick={handleFinish} disabled={isLoading}>
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Finish Setup
              </Button>
              )}
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}

    