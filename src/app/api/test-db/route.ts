import { NextResponse } from 'next/server';
import { testDatabaseConnection } from '@/app/actions/test-db';

export async function GET() {
  try {
    const result = await testDatabaseConnection();
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ 
      success: false, 
      error: (error as Error).message 
    }, { status: 500 });
  }
}