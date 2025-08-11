'use client';

import * as React from 'react';
import { useAuth } from '@/contexts/auth-context';
import { getSettings, type SettingsData } from '@/app/actions/settings';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

export default function SimpleDashboard() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  
  const [settings, setSettings] = React.useState<SettingsData | null>(null);
  const [status, setStatus] = React.useState<'loading' | 'setup_required' | 'ready'>('loading');

  React.useEffect(() => {
    async function fetchDashboardData() {
      if (authLoading) return;
      
      if (user) {
        try {
          console.log('SimpleDashboard: Fetching settings for user:', user.uid);
          setStatus('loading');
          
          const settingsData = await getSettings(user.uid);
          console.log('SimpleDashboard: Settings data received:', settingsData);
          
          if (!settingsData) {
            console.log('SimpleDashboard: No settings found, redirecting to setup');
            setStatus('setup_required');
            router.push('/setup');
            return;
          }

          setSettings(settingsData);
          setStatus('ready');
          console.log('SimpleDashboard: Data loaded successfully');

        } catch (error) {
          console.error("SimpleDashboard: Failed to fetch dashboard data:", error);
          setStatus('setup_required');
          router.push('/setup');
        }
      } else {
        router.push('/login');
      }
    }

    fetchDashboardData();
  }, [user, authLoading, router]);

  // Show loading state while auth is loading or data is loading
  if (authLoading || status === 'loading') {
    return (
       <div className="flex min-h-[calc(100vh-200px)] w-full flex-col items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">
          {authLoading ? 'Authenticating...' : 'Loading Dashboard...'}
        </p>
      </div>
    );
  }

  // Show setup required message
  if (status === 'setup_required') {
    return (
       <div className="flex min-h-[calc(100vh-200px)] w-full flex-col items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">
          Redirecting to setup...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8 p-8">
      <h1>Simple Dashboard</h1>
      {settings && (
        <div>
          <h2>Welcome to {settings.companyName}</h2>
          <p>Currency: {settings.currency}</p>
          <p>Petty Cash: {settings.pettyCashBalance}</p>
          <pre>{JSON.stringify(settings, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}