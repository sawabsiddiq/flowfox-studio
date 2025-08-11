'use client';

import * as React from 'react';
import { useAuth } from '@/contexts/auth-context';
import { getSettings } from '@/app/actions/settings';

export default function MinimalDashboard() {
  const { user, loading: authLoading } = useAuth();
  const [settings, setSettings] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (authLoading) return;
    
    if (user) {
      getSettings(user.uid).then(data => {
        console.log('MinimalDashboard: Settings data:', data);
        setSettings(data);
        setLoading(false);
      }).catch(error => {
        console.error('MinimalDashboard: Error:', error);
        setLoading(false);
      });
    }
  }, [user, authLoading]);

  if (authLoading || loading) {
    return <div>Loading...</div>;
  }

  if (!user) {
    return <div>Please log in</div>;
  }

  if (!settings) {
    return <div>No settings found</div>;
  }

  return (
    <div>
      <h1>Minimal Dashboard</h1>
      <p>Company: {settings.companyName}</p>
      <pre>{JSON.stringify(settings, null, 2)}</pre>
    </div>
  );
}