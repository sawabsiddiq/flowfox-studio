'use server';

import { db } from '@/lib/firebase-admin';

export async function debugUserSettings(userId: string) {
  try {
    if (!userId) {
      return { error: 'No user ID provided' };
    }
    
    const settingsRef = db.collection('settings').doc(userId);
    const docSnap = await settingsRef.get();
    
    if (docSnap.exists) {
      const data = docSnap.data();
      return {
        exists: true,
        data: {
          ...data,
          id: docSnap.id,
          createTime: data?.createTime?.toDate?.()?.toISOString?.() || data?.createTime,
          updateTime: data?.updateTime?.toDate?.()?.toISOString?.() || data?.updateTime,
        }
      };
    } else {
      return { exists: false, message: 'No document found for this user ID' };
    }
  } catch (error: any) {
    console.error('Debug error:', error);
    return { 
      error: error.message || 'Unknown error occurred',
      code: error.code,
      details: JSON.stringify(error, null, 2)
    };
  }
}