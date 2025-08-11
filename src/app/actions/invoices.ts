
'use server';

// Temporarily disabled AI functionality for deployment
// import {
//   suggestInvoiceApproval,
//   type SuggestInvoiceApprovalInput,
//   type SuggestInvoiceApprovalOutput,
// } from '@/ai/flows/suggest-invoice-approval';

export type SuggestInvoiceApprovalInput = {
  invoiceDescription: string;
  amount: number;
  vendor: string;
};

export type SuggestInvoiceApprovalOutput = {
  suggestion: string;
  confidence: number;
};

import type { Invoice } from '@/lib/types';
import { db, FieldValue } from '@/lib/firebase-admin';

export async function getInvoiceApprovalSuggestion(
  input: SuggestInvoiceApprovalInput
): Promise<SuggestInvoiceApprovalOutput> {
  // Temporary mock response - replace with AI when deployment is stable
  return {
    suggestion: "This invoice appears to be for legitimate business expenses. Consider approval pending verification of receipts.",
    confidence: 0.85
  };
}

export async function addInvoice(
  invoiceData: Omit<Invoice, 'id' | 'status' | 'userId' | 'createdAt' | 'updatedAt'>,
  userId: string
): Promise<{ success: boolean; error?: string, id?: string }> {
  if (!userId) {
    return { success: false, error: 'User is not authenticated.' };
  }
  try {
    const newInvoiceRef = db.collection('invoices').doc();
    const newInvoice: Omit<Invoice, 'id' | 'createdAt' | 'updatedAt'> & {createdAt: any, updatedAt: any} = {
      ...invoiceData,
      userId,
      status: 'not_approved' as const,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    };
    await newInvoiceRef.set(newInvoice);
    return { success: true, id: newInvoiceRef.id };
  } catch (error) {
    console.error('Error adding invoice to Firestore: ', error);
    return { success: false, error: 'Failed to create invoice.' };
  }
}

export async function getInvoices(userId: string): Promise<Invoice[]> {
  if (!userId) {
    return [];
  }
  try {
    const snapshot = await db.collection('invoices').where('userId', '==', userId).get();
    if (snapshot.empty) {
      return [];
    }
    const invoices = snapshot.docs.map(doc => {
      const data = doc.data() as Invoice;
      return {
        ...data,
        id: doc.id,
        purchaseDate: typeof data.purchaseDate === 'string' ? data.purchaseDate : (data.purchaseDate as any)?.toISOString?.()?.split('T')[0] || new Date().toISOString().split('T')[0],
        createdAt: (data.createdAt as any)?.toDate?.() || data.createdAt || new Date(),
        updatedAt: (data.updatedAt as any)?.toDate?.() || data.updatedAt || new Date(),
      };
    });
    return invoices;
  } catch (error) {
    console.error("Error in getInvoices:", JSON.stringify(error, null, 2));
    return [];
  }
}

export async function getInvoice(invoiceId: string, userId: string): Promise<Invoice | null> {
  if (!userId || !invoiceId) {
    return null;
  }
  try {
    const invoiceRef = db.collection('invoices').doc(invoiceId);
    const docSnap = await invoiceRef.get();
    
    if (docSnap.exists) {
      const data = docSnap.data() as Invoice;
      // Check if the user has permission to view this invoice
      if (data.userId !== userId) {
        return null;
      }
      
      return {
        ...data,
        id: docSnap.id,
        purchaseDate: typeof data.purchaseDate === 'string' ? data.purchaseDate : (data.purchaseDate as any)?.toISOString?.()?.split('T')[0] || new Date().toISOString().split('T')[0],
        createdAt: (data.createdAt as any)?.toDate?.() || data.createdAt || new Date(),
        updatedAt: (data.updatedAt as any)?.toDate?.() || data.updatedAt || new Date(),
      };
    } else {
      return null;
    }
  } catch (error) {
    console.error("Error in getInvoice:", JSON.stringify(error, null, 2));
    return null;
  }
}

export async function getInvoiceById(invoiceId: string, userId: string): Promise<Invoice | null> {
    if (!userId) {
        return null;
    }
    try {
        const docRef = db.collection('invoices').doc(invoiceId);
        const docSnap = await docRef.get();

        if (docSnap.exists) {
            const invoice = docSnap.data() as Invoice;
            if (invoice.userId === userId) {
                 return {
                    ...invoice,
                    id: docSnap.id,
                    purchaseDate: typeof invoice.purchaseDate === 'string' ? invoice.purchaseDate : (invoice.purchaseDate as any)?.toISOString?.()?.split('T')[0] || new Date().toISOString().split('T')[0],
                    createdAt: (invoice.createdAt as any)?.toDate?.() || invoice.createdAt || new Date(),
                    updatedAt: (invoice.updatedAt as any)?.toDate?.() || invoice.updatedAt || new Date(),
                } as Invoice;
            }
        }
        return null; 
    } catch (error) {
        console.error('Error getting invoice from Firestore: ', error);
        return null;
    }
}

export async function updateInvoiceStatus(invoiceId: string, status: Invoice['status'], userId: string): Promise<{ success: boolean, error?: string }> {
    if (!userId) {
        return { success: false, error: 'User is not authenticated.' };
    }
    try {
        const invoiceRef = db.collection('invoices').doc(invoiceId);
        const doc = await invoiceRef.get();
        if (!doc.exists) {
            return { success: false, error: 'Invoice not found.' };
        }
        const invoice = doc.data() as Invoice;
        if (invoice.userId !== userId) {
            return { success: false, error: 'Unauthorized.' };
        }
        await invoiceRef.update({ status });
        return { success: true };
    } catch (error) {
        console.error('Error updating invoice status:', error);
        return { success: false, error: 'Failed to update invoice status.' };
    }
}
