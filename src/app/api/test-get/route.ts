import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase-admin';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get('userId');

  if (!userId) {
    return NextResponse.json({ error: 'userId parameter is required' }, { status: 400 });
  }

  try {
    console.log('API Test Get: Testing get for user:', userId);
    
    const settingsRef = db.collection('settings').doc(userId);
    const docSnap = await settingsRef.get();
    
    if (docSnap.exists) {
      const data = docSnap.data();
      console.log('API Test Get: Document found:', JSON.stringify(data, null, 2));
      
      // Convert timestamp if it exists
      const result = {
        ...data,
        createdAt: data?.createdAt?.toDate?.()?.toISOString?.() || data?.createdAt,
      };
      
      return NextResponse.json({ exists: true, data: result });
    } else {
      console.log('API Test Get: No document found for user:', userId);
      return NextResponse.json({ exists: false, message: 'No settings found for this user' });
    }
  } catch (error: any) {
    console.error('API Test Get: Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}