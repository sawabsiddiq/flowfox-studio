// Core Types for FlowFox Application
export type InvoiceStatus = 'not_approved' | 'approved' | 'received' | 'deposited' | 'released';
export type PaymentMethod = 'petty_cash' | 'credit_card' | 'others';
export type PurchaseType = 'office_supplies' | 'travel' | 'software' | 'utilities' | 'other';

// User and Authentication Types
export interface User {
  uid: string;
  email: string;
  displayName?: string;
  emailVerified: boolean;
}

// Assistant Type
export interface Assistant {
  id: string;
  name: string;
  balance: number;
}

// Invoice Type
export interface Invoice {
  id: string;
  userId: string;
  description: string;
  invoiceNumber: string;
  purchaseType: PurchaseType;
  purchaseDate: string; // ISO date string (YYYY-MM-DD)
  paymentMethod: PaymentMethod;
  amount: number;
  vendorName: string;
  facilityName: string;
  paidByAssistantId?: string;
  status: InvoiceStatus;
  receivedAmount?: number;
  attachmentUrl?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Form Types
export interface InvoiceFormData {
  description: string;
  invoiceNumber: string;
  purchaseType: PurchaseType;
  purchaseDate: Date;
  paymentMethod: PaymentMethod;
  amount: number;
  vendorName: string;
  facilityName: string;
  notes?: string;
}

// Settings Types
export interface CompanySettings {
  companyName: string;
  currency: string;
  pettyCashBalance: number;
  pendingReimbursements: number;
  awaitingVendorPayment: number;
  creditCardPending: number;
  assistants: Assistant[];
}

// API Response Types
export interface ApiResponse<T = void> {
  success: boolean;
  data?: T;
  error?: string;
}

// Dashboard Types
export interface DashboardStats {
  pettyCash: number;
  totalAssistantBalance: number;
  pendingReimbursements: number;
  awaitingVendorPayment: number;
  thisMonthExpenses: number;
  creditCardPending: number;
}

// Chart Data Types
export interface ChartDataPoint {
  name: string;
  value: number;
  fill?: string;
}

// Vendor Type
export interface Vendor {
  id: string;
  name: string;
  totalTransactions: number;
  totalAmount: number;
  lastTransactionDate: string;
}

// Transaction Type for Assistant Tracking
export interface AssistantTransaction {
  id: string;
  assistantId: string;
  type: 'allocation' | 'expense';
  amount: number;
  date: string;
  invoiceId?: string;
  balance: number;
  description: string;
}