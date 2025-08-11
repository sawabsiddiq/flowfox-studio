'use client';

import * as React from 'react';
import { useAuth } from '@/contexts/auth-context';
import { getSettings } from '@/app/actions/settings';
import { useRouter } from 'next/navigation';

export default function TestDashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  
  const [settings, setSettings] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    async function fetchSettings() {
      console.log('TestDashboard: useEffect triggered');
      console.log('TestDashboard: authLoading:', authLoading);
      console.log('TestDashboard: user:', user);
      
      if (authLoading) {
        console.log('TestDashboard: Auth still loading...');
        return;
      }
      
      if (user) {
        console.log('TestDashboard: User present, ID:', user.uid);
        try {
          console.log('TestDashboard: Calling getSettings for user:', user.uid);
          const settingsData = await getSettings(user.uid);
          console.log('TestDashboard: Settings data received:', JSON.stringify(settingsData, null, 2));
          console.log('TestDashboard: Settings exist:', !!settingsData);
          
          if (settingsData) {
            setSettings(settingsData);
          } else {
            console.log('TestDashboard: No settings found');
          }
        } catch (error) {
          console.error('TestDashboard: Error fetching settings:', error);
        } finally {
          setLoading(false);
        }
      } else {
        console.log('TestDashboard: No user, redirecting to login');
        router.push('/login');
      }
    }

    fetchSettings();
  }, [user, authLoading, router]);

  if (authLoading || loading) {
    return <div>Loading...</div>;
  }

  if (!user) {
    return <div>Not logged in</div>;
  }

  if (!settings) {
    return <div>No settings found. <a href="/setup">Go to setup</a></div>;
  }

  return (
    <div>
      <h1>Test Dashboard</h1>
      <p>User ID: {user.uid}</p>
      <p>Company Name: {settings.companyName}</p>
      <p>Settings exist: Yes</p>
      <pre>{JSON.stringify(settings, null, 2)}</pre>
    </div>
  );
}