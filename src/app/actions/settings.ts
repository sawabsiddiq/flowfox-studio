'use server';

import type { Assistant } from '@/lib/types';
import { db, FieldValue } from '@/lib/firebase-admin';

export interface SettingsData {
  companyName: string;
  currency: string;
  pettyCashBalance: number;
  pendingReimbursements: number;
  awaitingVendorPayment: number;
  creditCardPending: number;
  assistants: Assistant[];
  userId: string;
  createdAt?: any;
}

type SettableSettingsData = Omit<SettingsData, 'userId' | 'createdAt'>;

function sanitizeData(data: Partial<SettableSettingsData>): SettableSettingsData {
  const assistants = Array.isArray(data.assistants)
    ? data.assistants.map(a => ({
        id: a.id || '',
        name: a.name || '',
        balance: typeof a.balance === 'number' && !isNaN(a.balance) ? a.balance : 0,
      }))
    : [];

  return {
    companyName: data.companyName || '',
    currency: data.currency || 'AED',
    pettyCashBalance: typeof data.pettyCashBalance === 'number' && !isNaN(data.pettyCashBalance) ? data.pettyCashBalance : 0,
    pendingReimbursements: typeof data.pendingReimbursements === 'number' && !isNaN(data.pendingReimbursements) ? data.pendingReimbursements : 0,
    awaitingVendorPayment: typeof data.awaitingVendorPayment === 'number' && !isNaN(data.awaitingVendorPayment) ? data.awaitingVendorPayment : 0,
    creditCardPending: typeof data.creditCardPending === 'number' && !isNaN(data.creditCardPending) ? data.creditCardPending : 0,
    assistants,
  };
}

export async function saveSetupData(data: SettableSettingsData, userId: string) {
  console.log('saveSetupData: Function called with userId:', userId);
  console.log('saveSetupData: Data received:', JSON.stringify(data, null, 2));
  
  if (!userId) {
    console.log('saveSetupData: No userId provided');
    return { success: false, error: 'User is not authenticated.' };
  }

  try {
    // Log the data we're trying to save
    console.log('saveSetupData: Attempting to save settings for user:', userId);
    console.log('saveSetupData: Data to save:', JSON.stringify(data, null, 2));
    
    const settingsRef = db.collection('settings').doc(userId);
    console.log('saveSetupData: Settings reference created');

    const sanitizedData = sanitizeData(data);
    console.log('saveSetupData: Data sanitized:', JSON.stringify(sanitizedData, null, 2));
    
    console.log('saveSetupData: Attempting to get snapshot');
    const snap = await settingsRef.get();
    console.log('saveSetupData: Snapshot retrieved, exists:', snap.exists);
    
    if (!snap.exists) {
      console.log('saveSetupData: Creating new settings document');
      const saveData = {
        ...sanitizedData,
        userId,
        createdAt: FieldValue.serverTimestamp(),
      };
      console.log('saveSetupData: Save data for new document:', JSON.stringify(saveData, null, 2));
      await settingsRef.set(saveData, { merge: false });
    } else {
      console.log('saveSetupData: Updating existing settings document');
      // For updates, we need to preserve the createdAt field and only update the other fields
      const updateData = {
        ...sanitizedData,
        userId,
      };
      console.log('saveSetupData: Update data for existing document:', JSON.stringify(updateData, null, 2));
      await settingsRef.update(updateData);
    }

    console.log('saveSetupData: Settings saved successfully');
    return { success: true };
  } catch (err: any) {
    console.error('CRITICAL saveSetupData error:', err);
    console.error('Error details:', {
      code: err.code,
      message: err.message,
      stack: err.stack,
      name: err.name
    });
    
    // Try to get more specific error information
    let errorMessage = 'An unknown database error occurred';
    if (err.code) {
      errorMessage = `Database error (${err.code}): ${err.message || 'No message'}`;
    } else if (err.message) {
      errorMessage = `Database error: ${err.message}`;
    } else {
      // If we don't have a specific error message, let's try to stringify the error
      try {
        errorMessage = `Database error: ${JSON.stringify(err)}`;
      } catch (stringifyErr) {
        errorMessage = `Database error: Unable to process error object`;
      }
    }
    
    return { success: false, error: errorMessage };
  }
}

export async function getSettings(userId: string): Promise<SettingsData | null> {
    console.log('getSettings: Function called with userId:', userId);
    
    if (!userId) {
        console.log('getSettings: No userId provided');
        return null;
    }
    
    try {
        console.log('getSettings: Attempting to retrieve settings for user:', userId);
        const settingsRef = db.collection('settings').doc(userId);
        console.log('getSettings: Getting document snapshot');
        const docSnap = await settingsRef.get();
        console.log('getSettings: Document snapshot exists:', docSnap.exists);
        console.log('getSettings: Document snapshot data:', docSnap.exists ? JSON.stringify(docSnap.data(), null, 2) : 'No data');

        if (docSnap.exists) {
            const data = docSnap.data();
            console.log('getSettings: Document exists, raw data:', JSON.stringify(data, null, 2));
            
            // Validate that we have the required fields
            if (!data) {
                console.log('getSettings: Document exists but no data found');
                return null;
            }
            
            // Ensure assistants array exists
            if (!data.assistants) {
                console.log('getSettings: No assistants array found, creating empty array');
                data.assistants = [];
            }
            
            // Convert Firestore Timestamps to Dates for client-side consumption
            const createdAt = data.createdAt?.toDate?.() || data.createdAt || null;
            
            const result = {
                ...data,
                createdAt,
            } as SettingsData;
            
            console.log('getSettings: Returning validated data:', JSON.stringify(result, null, 2));
            return result;
        } else {
            console.log('getSettings: No document found for user:', userId);
            return null;
        }
    } catch (error: any) {
        console.error("Error in getSettings:", JSON.stringify(error, null, 2));
        return null;
    }
}
