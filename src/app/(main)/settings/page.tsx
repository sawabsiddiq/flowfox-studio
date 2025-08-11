
'use client';

import * as React from 'react';
import { useTheme } from 'next-themes';
import { PageHeader } from "@/components/common/page-header";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { Assistant } from '@/lib/types';
import { Loader2, PlusCircle, Trash2 } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { useAuth } from '@/contexts/auth-context';
import { getSettings, saveSetupData } from '@/app/actions/settings';
import { useToast } from '@/hooks/use-toast';
import type { SettingsData } from '@/app/actions/settings';

const initialAdminSettings: Omit<SettingsData, 'userId' | 'createdAt'> = {
    companyName: '',
    currency: 'AED',
    pettyCashBalance: 0,
    pendingReimbursements: 0,
    awaitingVendorPayment: 0,
    creditCardPending: 0,
    assistants: [],
};

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);

  // Profile State
  const [name, setName] = React.useState("John Doe");
  const [email, setEmail] = React.useState("john.doe@example.com");

  // Notifications State
  const [notifications, setNotifications] = React.useState({
    approvals: true,
    summary: false,
    nandakumar: true,
  });
  
  const [adminSettings, setAdminSettings] = React.useState<Omit<SettingsData, 'userId' | 'createdAt'>>(initialAdminSettings);

  React.useEffect(() => {
    async function loadSettings() {
      if (user) {
        setLoading(true);
        try {
          const settings = await getSettings(user.uid);
          if (settings) {
            setAdminSettings({
              companyName: settings.companyName || '',
              currency: settings.currency || 'AED',
              pettyCashBalance: settings.pettyCashBalance || 0,
              pendingReimbursements: settings.pendingReimbursements || 0,
              awaitingVendorPayment: settings.awaitingVendorPayment || 0,
              creditCardPending: settings.creditCardPending || 0,
              assistants: settings.assistants || [],
            });
          } else {
            setAdminSettings(initialAdminSettings);
          }
        } catch (error) {
          console.error("Failed to load settings:", error);
          toast({ title: "Error", description: "Could not load settings.", variant: "destructive" });
        } finally {
            if (user.displayName) setName(user.displayName);
            if (user.email) setEmail(user.email);
            setLoading(false);
        }
      }
    }
    loadSettings();
  }, [user, toast]);


  const handleNotificationChange = (key: keyof typeof notifications) => {
    setNotifications(prev => ({ ...prev, [key]: !prev[key] }));
  };
  
  const handleAdminChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    const numericValue = value === '' ? 0 : parseFloat(value);
    setAdminSettings(prev => ({ ...prev, [id]: isNaN(numericValue) ? 0 : numericValue }));
  };

  const handleProfileSave = () => {
    console.log("Saving profile:", { name, email });
    toast({ title: "Profile Saved", description: "Your profile information has been updated." });
  };

  const handleAppearanceSave = () => {
    console.log("Saving appearance settings");
    toast({ title: "Appearance Saved", description: "Your theme preferences have been updated." });
  };

  const handleNotificationsSave = () => {
    console.log("Saving notification settings:", notifications);
    toast({ title: "Notifications Saved", description: "Your notification preferences have been updated." });
  };

  const handleAdminSave = async () => {
    if (!user) {
      toast({ title: "Error", description: "You are not authenticated.", variant: "destructive" });
      return;
    }
    setSaving(true);
    const result = await saveSetupData(adminSettings, user.uid);

    if (result.success) {
      toast({ title: "Admin Settings Saved", description: "Your administrative settings have been successfully updated." });
    } else {
      toast({ title: "Error Saving Settings", description: result.error, variant: "destructive", duration: 10000 });
    }
    setSaving(false);
  }

  const handleAddAssistant = () => {
    setAdminSettings(prev => ({
        ...prev,
        assistants: [...prev.assistants, { id: uuidv4(), name: '', balance: 0 }]
    }));
  }

  const handleRemoveAssistant = (id: string) => {
    setAdminSettings(prev => ({
        ...prev,
        assistants: prev.assistants.filter(a => a.id !== id)
    }));
  }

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

    setAdminSettings(prev => ({
        ...prev,
        assistants: prev.assistants.map(a => a.id === id ? { ...a, [field]: finalValue } : a)
    }));
  }

  if (loading) {
    return (
        <div className="flex flex-col">
            <PageHeader
                title="Settings"
                description="Manage your account settings and application preferences."
            />
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
      </div>
    );
  }

  return (
    <>
      <PageHeader
        title="Settings"
        description="Manage your account settings and application preferences."
      />
      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 mb-4 sm:mb-6 h-auto p-1">
          <TabsTrigger value="profile" className="text-xs sm:text-sm px-2 py-2">Profile</TabsTrigger>
          <TabsTrigger value="appearance" className="text-xs sm:text-sm px-2 py-2">Theme</TabsTrigger>
          <TabsTrigger value="notifications" className="text-xs sm:text-sm px-2 py-2">Alerts</TabsTrigger>
          <TabsTrigger value="admin" className="text-xs sm:text-sm px-2 py-2">Admin</TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg sm:text-xl">Profile</CardTitle>
              <CardDescription className="text-sm">
                This is how others will see you on the site.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 sm:space-y-6 px-4 sm:px-6">
              <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
                <Avatar className="h-20 w-20 sm:h-24 sm:w-24">
                  <AvatarImage src={user?.photoURL || "https://placehold.co/100x100.png"} data-ai-hint="leaves portrait" />
                  <AvatarFallback className="text-lg">{email.charAt(0).toUpperCase()}</AvatarFallback>
                </Avatar>
                <Button variant="outline" size="sm" className="w-full sm:w-auto">
                  Change Photo
                </Button>
              </div>
              <div className="space-y-2">
                <Label htmlFor="name" className="text-sm font-medium">Name</Label>
                <Input 
                  id="name" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  className="h-10"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium">Email</Label>
                <Input 
                  id="email" 
                  type="email" 
                  value={email} 
                  onChange={(e) => setEmail(e.target.value)} 
                  disabled 
                  className="h-10"
                />
              </div>
            </CardContent>
            <CardFooter className="border-t px-4 sm:px-6 py-3 sm:py-4">
              <Button onClick={handleProfileSave} className="w-full sm:w-auto">
                Save Changes
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>

        <TabsContent value="appearance">
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg sm:text-xl">Appearance</CardTitle>
              <CardDescription className="text-sm">
                Customize the look and feel of your app.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 sm:space-y-6 px-4 sm:px-6">
              <div className="space-y-3">
                <Label className="text-sm font-medium">Theme</Label>
                <RadioGroup 
                    value={theme}
                    onValueChange={setTheme}
                    className="grid grid-cols-1 gap-3 pt-2"
                >
                  <Label className="relative cursor-pointer rounded-lg border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground [&:has([data-state=checked])]:border-primary transition-colors">
                     <RadioGroupItem value="light" id="light" className="sr-only" />
                    <div className="flex items-center space-x-3">
                      <div className="w-4 h-4 rounded-full bg-white border-2 border-gray-300"></div>
                      <div className="flex-1">
                        <span className="block font-medium">Light</span>
                        <span className="text-xs text-muted-foreground">Clean and bright interface</span>
                      </div>
                    </div>
                  </Label>
                   <Label className="relative cursor-pointer rounded-lg border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground [&:has([data-state=checked])]:border-primary transition-colors">
                     <RadioGroupItem value="dark" id="dark" className="sr-only" />
                    <div className="flex items-center space-x-3">
                      <div className="w-4 h-4 rounded-full bg-gray-800 border-2 border-gray-600"></div>
                      <div className="flex-1">
                        <span className="block font-medium">Dark</span>
                        <span className="text-xs text-muted-foreground">Easy on the eyes in low light</span>
                      </div>
                    </div>
                  </Label>
                   <Label className="relative cursor-pointer rounded-lg border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground [&:has([data-state=checked])]:border-primary transition-colors">
                     <RadioGroupItem value="system" id="system" className="sr-only" />
                    <div className="flex items-center space-x-3">
                      <div className="w-4 h-4 rounded-full bg-gradient-to-r from-white to-gray-800 border-2 border-gray-400"></div>
                      <div className="flex-1">
                        <span className="block font-medium">System</span>
                        <span className="text-xs text-muted-foreground">Follows your device settings</span>
                      </div>
                    </div>
                  </Label>
                </RadioGroup>
              </div>
            </CardContent>
             <CardFooter className="border-t px-4 sm:px-6 py-3 sm:py-4">
              <Button onClick={handleAppearanceSave} className="w-full sm:w-auto">Save Changes</Button>
             </CardFooter>
          </Card>
        </TabsContent>

        <TabsContent value="notifications">
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg sm:text-xl">Notifications</CardTitle>
              <CardDescription className="text-sm">
                Choose what you want to be notified about.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 px-4 sm:px-6">
              <div className="flex items-start justify-between rounded-lg border p-4 gap-4">
                <div className="space-y-1 flex-1 min-w-0">
                  <Label className="text-sm font-medium">Invoice Approvals</Label>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Receive an email when an invoice is approved or rejected.
                  </p>
                </div>
                <Switch 
                  checked={notifications.approvals}
                  onCheckedChange={() => handleNotificationChange('approvals')}
                  className="flex-shrink-0 mt-1"
                />
              </div>
              
              <div className="flex items-start justify-between rounded-lg border p-4 gap-4">
                <div className="space-y-1 flex-1 min-w-0">
                  <Label className="text-sm font-medium">Weekly Summary</Label>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Get a summary of your financial activity every week.
                  </p>
                </div>
                <Switch 
                    checked={notifications.summary}
                    onCheckedChange={() => handleNotificationChange('summary')}
                    className="flex-shrink-0 mt-1"
                />
              </div>
              
               <div className="flex items-start justify-between rounded-lg border p-4 gap-4">
                <div className="space-y-1 flex-1 min-w-0">
                  <Label className="text-sm font-medium">Assistant Funds</Label>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Get notified when an assistant&apos;s balance is running low.
                  </p>
                </div>
                <Switch 
                  checked={notifications.nandakumar}
                  onCheckedChange={() => handleNotificationChange('nandakumar')}
                  className="flex-shrink-0 mt-1"
                />
              </div>
            </CardContent>
            <CardFooter className="border-t px-4 sm:px-6 py-3 sm:py-4">
              <Button onClick={handleNotificationsSave} className="w-full sm:w-auto">Save Changes</Button>
            </CardFooter>
          </Card>
        </TabsContent>

        <TabsContent value="admin">
            <Card>
                <CardHeader className="pb-4">
                    <CardTitle className="text-lg sm:text-xl">Administrative Settings</CardTitle>
                    <CardDescription className="text-sm">
                        Manage core application data and configurations. Use with caution.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6 px-4 sm:px-6">
                    <div className="space-y-4 rounded-lg border p-4">
                      <Label className="text-sm font-medium">Team Assistants</Label>
                      <div className="space-y-3">
                        {adminSettings.assistants.map((assistant) => (
                          <div key={assistant.id} className="space-y-3 p-3 bg-muted/50 rounded-lg">
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-medium">Assistant Details</span>
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                onClick={() => handleRemoveAssistant(assistant.id)}
                                className="text-destructive hover:text-destructive"
                              >
                                <Trash2 className="h-4 w-4" />
                                <span className="ml-1 sm:hidden">Remove</span>
                              </Button>
                            </div>
                            <div className="space-y-2">
                              <Input 
                                placeholder="Assistant Name" 
                                value={assistant.name}
                                onChange={(e) => handleAssistantChange(assistant.id, 'name', e.target.value)}
                                className="h-10"
                              />
                              <div className="flex items-center space-x-2">
                                <span className="text-sm text-muted-foreground min-w-0 flex-shrink-0">Balance:</span>
                                <Input 
                                  type="number"
                                  placeholder="0" 
                                  value={assistant.balance}
                                  onChange={(e) => handleAssistantChange(assistant.id, 'balance', e.target.value)}
                                  className="flex-1 h-10"
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                      <Button variant="outline" size="sm" onClick={handleAddAssistant} className="w-full sm:w-auto">
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Add Assistant
                      </Button>
                    </div>

                     <div className="space-y-4">
                        <h4 className="text-sm font-medium">Financial Balances</h4>
                        <div className="grid grid-cols-1 gap-4">
                          <div className="space-y-2">
                              <Label htmlFor="pettyCashBalance" className="text-sm font-medium">Petty Cash Balance</Label>
                              <Input id="pettyCashBalance" type="number" value={adminSettings.pettyCashBalance} onChange={handleAdminChange} className="h-10" />
                          </div>
                          <div className="space-y-2">
                              <Label htmlFor="pendingReimbursements" className="text-sm font-medium">Pending Reimbursements</Label>
                              <Input id="pendingReimbursements" type="number" value={adminSettings.pendingReimbursements} onChange={handleAdminChange} className="h-10" />
                          </div>
                          <div className="space-y-2">
                              <Label htmlFor="awaitingVendorPayment" className="text-sm font-medium">Awaiting Vendor Payment</Label>
                              <Input id="awaitingVendorPayment" type="number" value={adminSettings.awaitingVendorPayment} onChange={handleAdminChange} className="h-10" />
                          </div>
                          <div className="space-y-2">
                              <Label htmlFor="creditCardPending" className="text-sm font-medium">Credit Cards Pending Deposit</Label>
                              <Input id="creditCardPending" type="number" value={adminSettings.creditCardPending} onChange={handleAdminChange} className="h-10" />
                          </div>
                        </div>
                    </div>
                </CardContent>
                <CardFooter className="border-t px-4 sm:px-6 py-3 sm:py-4">
                    <Button onClick={handleAdminSave} disabled={saving} className="w-full sm:w-auto">
                        {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Save Changes
                    </Button>
                </CardFooter>
            </Card>
        </TabsContent>
      </Tabs>
    </>
  );
}
