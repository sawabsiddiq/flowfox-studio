import { NextResponse } from 'next/server';
import { db, FieldValue } from '@/lib/firebase-admin';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get('userId');

  if (!userId) {
    return NextResponse.json({ error: 'userId parameter is required' }, { status: 400 });
  }

  try {
    console.log('API Test Save: Testing save for user:', userId);
    
    // Test data
    const testData = {
      companyName: 'Test Company',
      currency: 'AED',
      pettyCashBalance: 1000,
      pendingReimbursements: 500,
      awaitingVendorPayment: 250,
      creditCardPending: 750,
      assistants: [{ id: 'test-assistant-1', name: 'Test Assistant', balance: 100 }],
      userId: userId,
      createdAt: FieldValue.serverTimestamp(),
    };

    const settingsRef = db.collection('settings').doc(userId);
    await settingsRef.set(testData, { merge: false });
    
    console.log('API Test Save: Test data saved successfully');
    return NextResponse.json({ success: true, message: 'Test data saved successfully' });
  } catch (error: any) {
    console.error('API Test Save: Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}