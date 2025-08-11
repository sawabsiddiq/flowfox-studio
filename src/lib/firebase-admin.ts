import 'server-only';
import { getApps, initializeApp, applicationDefault, cert } from 'firebase-admin/app';
import { getFirestore, FieldValue, Timestamp } from 'firebase-admin/firestore';

// Initialize Firebase Admin
let app;
let dbInstance;

try {
  if (getApps().length === 0) {
    // Try to use service account if available
    if (process.env.SERVICE_ACCOUNT_JSON) {
      const serviceAccount = JSON.parse(process.env.SERVICE_ACCOUNT_JSON);
      app = initializeApp({
        credential: cert(serviceAccount),
        projectId: serviceAccount.project_id,
      });
    } else {
      // Fallback to default credentials
      app = initializeApp({
        credential: applicationDefault(),
      });
    }
  } else {
    app = getApps()[0];
  }

  // Initialize Firestore
  dbInstance = getFirestore(app);
} catch (error) {
  console.error('Firebase Admin initialization error:', error);
  throw new Error('Failed to initialize Firebase Admin SDK');
}

export const db = dbInstance;
export { FieldValue, Timestamp };