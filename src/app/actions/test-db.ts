'use server';

import { db } from '@/lib/firebase-admin';

export async function testDatabaseConnection() {
  try {
    // Try to access the database
    console.log('Attempting to test database connection...');
    
    // First, let's verify the db instance exists
    if (!db) {
      console.error('Database instance is null or undefined');
      return { success: false, error: 'Database instance is not initialized' };
    }
    
    // Try to access the database
    const testRef = db.collection('test').doc('connection');
    await testRef.get();
    console.log('Database connection successful');
    return { success: true };
  } catch (error: any) {
    console.error('Database connection failed:', error);
    
    // Provide more detailed error information
    const errorInfo = {
      message: error.message,
      code: error.code,
      details: error.details,
      stack: error.stack
    };
    
    return { 
      success: false, 
      error: error.message,
      errorInfo: errorInfo
    };
  }
}