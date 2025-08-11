// Simple Firebase connection test
import { auth, db } from './firebase';

export function testFirebaseConnection() {
  try {
    console.log('🔥 Firebase Auth initialized:', !!auth);
    console.log('🔥 Firebase Firestore initialized:', !!db);
    console.log('🔥 Firebase Project ID:', auth.app.options.projectId);
    return true;
  } catch (error) {
    console.error('❌ Firebase connection error:', error);
    return false;
  }
}

// Test connection on import (development only)
if (process.env.NODE_ENV === 'development') {
  testFirebaseConnection();
}