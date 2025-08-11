export const runtime = 'nodejs'; // make sure this is not Edge
export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { getApps } from 'firebase-admin/app';
import { db, FieldValue } from '@/lib/firebase-admin';

export async function GET() {
  // Sanity-check logging
  console.log('GOOGLE_CLOUD_PROJECT', process.env.GOOGLE_CLOUD_PROJECT);
  console.log('Admin app options', getApps()[0]?.options);


  try {
    await db.collection('diagnostics').doc('ping').set({
      ok: true,
      at: FieldValue.serverTimestamp(),
    });
    return NextResponse.json({ status: 'WRITE_OK' }, { status: 200 });
  } catch (e: any) {
    console.error('TEST_WRITE_FAIL', e);
    return NextResponse.json(
      { status: 'WRITE_FAIL', code: e.code, message: e.message },
      { status: 500 }
    );
  }
}
