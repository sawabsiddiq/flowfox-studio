'use server';

import { db } from '@/lib/firebase-admin';
import { DashboardStats, Invoice, CompanySettings } from '@/lib/types';

export async function getDashboardStats(userId: string): Promise<DashboardStats | null> {
  if (!userId) {
    console.error('No userId provided to getDashboardStats');
    return null;
  }

  try {
    // Fetch all invoices for the user
    const invoicesSnapshot = await db
      .collection('invoices')
      .where('userId', '==', userId)
      .get();

    const invoices = invoicesSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    })) as Invoice[];

    // Fetch company settings
    const settingsDoc = await db
      .collection('settings')
      .doc(userId)
      .get();

    const settings = settingsDoc.exists ? (settingsDoc.data() as CompanySettings) : null;

    // Calculate stats from invoices
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth();
    const currentYear = currentDate.getFullYear();

    const thisMonthInvoices = invoices.filter(invoice => {
      const invoiceDate = new Date(invoice.purchaseDate);
      return invoiceDate.getMonth() === currentMonth && 
             invoiceDate.getFullYear() === currentYear;
    });

    const pendingInvoices = invoices.filter(invoice => 
      invoice.status === 'not_approved' || invoice.status === 'approved'
    );

    const awaitingVendorInvoices = invoices.filter(invoice => 
      invoice.status === 'received'
    );

    const creditCardInvoices = invoices.filter(invoice => 
      invoice.paymentMethod === 'credit_card' && 
      (invoice.status === 'approved' || invoice.status === 'received')
    );

    // Calculate totals
    const thisMonthExpenses = thisMonthInvoices.reduce((sum, invoice) => sum + invoice.amount, 0);
    const pendingReimbursements = pendingInvoices.reduce((sum, invoice) => sum + invoice.amount, 0);
    const awaitingVendorPayment = awaitingVendorInvoices.reduce((sum, invoice) => sum + invoice.amount, 0);
    const creditCardPending = creditCardInvoices.reduce((sum, invoice) => sum + invoice.amount, 0);

    const totalAssistantBalance = settings?.assistants?.reduce((sum, assistant) => sum + assistant.balance, 0) || 0;

    const stats: DashboardStats = {
      pettyCash: settings?.pettyCashBalance || 0,
      totalAssistantBalance,
      pendingReimbursements,
      awaitingVendorPayment,
      thisMonthExpenses,
      creditCardPending,
    };

    console.log('Dashboard stats calculated:', stats);
    return stats;

  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    return null;
  }
}

export async function getRecentInvoices(userId: string, limit: number = 5): Promise<Invoice[]> {
  if (!userId) {
    console.error('No userId provided to getRecentInvoices');
    return [];
  }

  try {
    const invoicesSnapshot = await db
      .collection('invoices')
      .where('userId', '==', userId)
      .orderBy('createdAt', 'desc')
      .limit(limit)
      .get();

    const invoices = invoicesSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate?.() || new Date(doc.data().createdAt),
      updatedAt: doc.data().updatedAt?.toDate?.() || new Date(doc.data().updatedAt || doc.data().createdAt),
    })) as Invoice[];

    console.log(`Fetched ${invoices.length} recent invoices for user ${userId}`);
    return invoices;

  } catch (error) {
    console.error('Error fetching recent invoices:', error);
    return [];
  }
}

export async function getMonthlyExpenseData(userId: string, months: number = 6): Promise<{ name: string; amount: number }[]> {
  if (!userId) {
    console.error('No userId provided to getMonthlyExpenseData');
    return [];
  }

  try {
    // Calculate date range
    const endDate = new Date();
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - months);

    const invoicesSnapshot = await db
      .collection('invoices')
      .where('userId', '==', userId)
      .get();

    const invoices = invoicesSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    })) as Invoice[];

    // Group by month
    const monthlyData: { [key: string]: number } = {};
    
    for (let i = 0; i < months; i++) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const monthKey = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      monthlyData[monthKey] = 0;
    }

    invoices.forEach(invoice => {
      const invoiceDate = new Date(invoice.purchaseDate);
      if (invoiceDate >= startDate && invoiceDate <= endDate) {
        const monthKey = invoiceDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
        if (monthlyData.hasOwnProperty(monthKey)) {
          monthlyData[monthKey] += invoice.amount;
        }
      }
    });

    const result = Object.entries(monthlyData)
      .map(([name, amount]) => ({ name, amount }))
      .reverse(); // Show oldest to newest

    console.log('Monthly expense data:', result);
    return result;

  } catch (error) {
    console.error('Error fetching monthly expense data:', error);
    return [];
  }
}

export async function getExpensesByCategory(userId: string): Promise<{ name: string; value: number; fill?: string }[]> {
  if (!userId) {
    console.error('No userId provided to getExpensesByCategory');
    return [];
  }

  try {
    const invoicesSnapshot = await db
      .collection('invoices')
      .where('userId', '==', userId)
      .get();

    const invoices = invoicesSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    })) as Invoice[];

    // Group by purchase type
    const categoryData: { [key: string]: number } = {};
    
    invoices.forEach(invoice => {
      const category = invoice.purchaseType.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
      categoryData[category] = (categoryData[category] || 0) + invoice.amount;
    });

    const colors = [
      '#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#00ff7f',
      '#ff69b4', '#dda0dd', '#87ceeb', '#f0e68c', '#d3d3d3'
    ];

    const result = Object.entries(categoryData)
      .map(([name, value], index) => ({
        name,
        value,
        fill: colors[index % colors.length]
      }))
      .sort((a, b) => b.value - a.value);

    console.log('Expenses by category:', result);
    return result;

  } catch (error) {
    console.error('Error fetching expenses by category:', error);
    return [];
  }
}