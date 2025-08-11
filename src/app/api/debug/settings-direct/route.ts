export const runtime = 'nodejs';

import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase-admin';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get('userId');
  
  if (!userId) {
    return NextResponse.json({ error: 'userId is required' }, { status: 400 });
  }
  
  try {
    console.log('API: Attempting to retrieve settings for user:', userId);
    const settingsRef = db.collection('settings').doc(userId);
    const docSnap = await settingsRef.get();
    console.log('API: Document snapshot exists:', docSnap.exists);

    if (docSnap.exists) {
      const data = docSnap.data();
      console.log('API: Document exists, raw data:', JSON.stringify(data, null, 2));
      
      // Convert Firestore Timestamps to Dates for client-side consumption
      const createdAt = data?.createdAt?.toDate?.() || data?.createdAt || null;
      
      const result = {
        ...data,
        createdAt,
      };
      
      console.log('API: Returning data:', JSON.stringify(result, null, 2));
      return NextResponse.json(result);
    } else {
      console.log('API: No document found for user:', userId);
      return NextResponse.json({ exists: false, message: 'No document found for this user ID' });
    }
  } catch (error: any) {
    console.error("API Error:", JSON.stringify(error, null, 2));
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}