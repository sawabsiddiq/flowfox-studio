import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase-admin';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get('userId');

  if (!userId) {
    return NextResponse.json({ error: 'userId parameter is required' }, { status: 400 });
  }

  try {
    console.log('API Check Settings: Looking for user:', userId);
    const settingsRef = db.collection('settings').doc(userId);
    const docSnap = await settingsRef.get();
    
    if (docSnap.exists) {
      const data = docSnap.data();
      console.log('API Check Settings: Document found:', JSON.stringify(data, null, 2));
      return NextResponse.json({
        exists: true,
        data: {
          ...data,
          id: docSnap.id,
          createdAt: data?.createdAt?.toDate?.()?.toISOString?.() || data?.createdAt,
        }
      });
    } else {
      console.log('API Check Settings: No document found for user:', userId);
      return NextResponse.json({ exists: false, message: 'No settings found for this user' });
    }
  } catch (error: any) {
    console.error('API Check Settings: Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}