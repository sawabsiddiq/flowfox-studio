import 'server-only';
import { getApps, initializeApp, applicationDefault, cert } from 'firebase-admin/app';
import { getFirestore, FieldValue, Timestamp } from 'firebase-admin/firestore';

// Initialize Firebase Admin
let app;
let dbInstance;

try {
  if (getApps().length === 0) {
    // Use individual environment variables to avoid JSON parsing issues
    if (process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_PRIVATE_KEY && process.env.FIREBASE_CLIENT_EMAIL) {
      // Individual environment variables approach
      const serviceAccount = {
        type: 'service_account',
        project_id: process.env.FIREBASE_PROJECT_ID,
        private_key_id: process.env.FIREBASE_PRIVATE_KEY_ID || '',
        private_key: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
        client_email: process.env.FIREBASE_CLIENT_EMAIL,
        client_id: process.env.FIREBASE_CLIENT_ID || '',
        auth_uri: 'https://accounts.google.com/o/oauth2/auth',
        token_uri: 'https://oauth2.googleapis.com/token',
        auth_provider_x509_cert_url: 'https://www.googleapis.com/oauth2/v1/certs',
        client_x509_cert_url: `https://www.googleapis.com/robot/v1/metadata/x509/${process.env.FIREBASE_CLIENT_EMAIL?.replace('@', '%40')}`,
        universe_domain: 'googleapis.com'
      };
      
      app = initializeApp({
        credential: cert(serviceAccount as any),
        projectId: process.env.FIREBASE_PROJECT_ID,
      });
    } else {
      // Development mode or missing credentials - use minimal setup
      console.warn('Firebase Admin SDK not fully configured, using basic setup');
      app = initializeApp({
        projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'cashflow-plus',
      });
    }
  } else {
    app = getApps()[0];
  }

  // Initialize Firestore
  dbInstance = getFirestore(app);
} catch (error) {
  console.error('Firebase Admin initialization error:', error);
  // Don't throw error - continue with degraded functionality
  console.warn('Continuing without Firebase Admin SDK');
}

export const db = dbInstance;
export { FieldValue, Timestamp };