'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/auth-context';
import { getSettings } from '@/app/actions/settings';
import { saveSetupData } from '@/app/actions/settings';
import { v4 as uuidv4 } from 'uuid';

export default function TestDBPage() {
  const { user } = useAuth();
  const [debugInfo, setDebugInfo] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(false);

  const handleCheckSettings = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      console.log('TestDB: Checking settings for user ID:', user.uid);
      const settings = await getSettings(user.uid);
      setDebugInfo({
        action: 'getSettings',
        userId: user.uid,
        settingsExists: !!settings,
        settingsData: settings,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      setDebugInfo({
        action: 'getSettings',
        userId: user.uid,
        error: error instanceof Error ? error.message : String(error),
        timestamp: new Date().toISOString()
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveTestSettings = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      console.log('TestDB: Saving test settings for user ID:', user.uid);
      const testData = {
        companyName: 'Test Company',
        currency: 'AED',
        pettyCashBalance: 1000,
        pendingReimbursements: 500,
        awaitingVendorPayment: 250,
        creditCardPending: 750,
        assistants: [{ id: uuidv4(), name: 'Test Assistant', balance: 100 }],
      };
      
      const result = await saveSetupData(testData, user.uid);
      setDebugInfo({
        action: 'saveSetupData',
        userId: user.uid,
        result,
        testData,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      setDebugInfo({
        action: 'saveSetupData',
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
          <CardTitle>Database Test</CardTitle>
          <CardDescription>
            Test database operations
          </CardDescription>
          {user && (
            <div className="mt-2 p-2 bg-muted rounded">
              <p className="text-sm">Current User ID: {user.uid}</p>
            </div>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2 flex-wrap">
            <Button onClick={handleCheckSettings} disabled={loading || !user}>
              {loading ? 'Checking...' : 'Check Settings'}
            </Button>
            <Button onClick={handleSaveTestSettings} disabled={loading || !user} variant="secondary">
              {loading ? 'Saving...' : 'Save Test Settings'}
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