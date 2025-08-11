'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/auth-context';
import { getSettings } from '@/app/actions/settings';
import { debugUserSettings } from '@/app/actions/debug';
import type { SettingsData } from '@/app/actions/settings';

export default function DebugPage() {
  const { user } = useAuth();
  const [debugInfo, setDebugInfo] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(false);

  const handleCheckSettingsClient = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      console.log('Debug: Checking settings for user ID:', user.uid);
      const settings = await getSettings(user.uid);
      setDebugInfo({
        type: 'Client Action',
        userId: user.uid,
        settingsExists: !!settings,
        settingsData: settings,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      setDebugInfo({
        type: 'Client Action',
        userId: user.uid,
        error: error instanceof Error ? error.message : String(error),
        timestamp: new Date().toISOString()
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCheckSettingsServer = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      console.log('Debug: Checking settings (server) for user ID:', user.uid);
      const result = await debugUserSettings(user.uid);
      setDebugInfo({
        type: 'Server Action',
        userId: user.uid,
        result,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      setDebugInfo({
        type: 'Server Action',
        userId: user.uid,
        error: error instanceof Error ? error.message : String(error),
        timestamp: new Date().toISOString()
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-8">
      <Card>
        <CardHeader>
          <CardTitle>Database Debug</CardTitle>
          <CardDescription>
            Check what&apos;s actually stored in the database for your user
          </CardDescription>
          {user && (
            <div className="mt-2 p-2 bg-muted rounded">
              <p className="text-sm">Current User ID: {user.uid}</p>
            </div>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2 flex-wrap">
            <Button onClick={handleCheckSettingsClient} disabled={loading || !user}>
              {loading ? 'Checking...' : 'Check Settings (Client)'}
            </Button>
            <Button onClick={handleCheckSettingsServer} disabled={loading || !user}>
              {loading ? 'Checking...' : 'Check Settings (Server)'}
            </Button>
          </div>
          
          {debugInfo && (
            <div className="mt-4 p-4 bg-muted rounded-md">
              <h3 className="font-semibold mb-2">Debug Info:</h3>
              <pre className="text-sm overflow-auto">
                {JSON.stringify(debugInfo, null, 2)}
              </pre>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}