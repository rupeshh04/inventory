// ─── User ─────────────────────────────────────────────────────────────────────
export interface IUser {
  _id: string;
  name: string;
  email: string;
  role: 'admin' | 'staff';
  createdAt: string;
}

// ─── Category ─────────────────────────────────────────────────────────────────
export interface ICategory {
  _id: string;
  name: string;
  description?: string;
  createdAt: string;
}

// ─── Supplier ─────────────────────────────────────────────────────────────────
export interface ISupplier {
  _id: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  gstin?: string;
  createdAt: string;
}

// ─── Product ──────────────────────────────────────────────────────────────────
export type GstRate = 0 | 5 | 12 | 18 | 28;

export interface IProduct {
  _id: string;
  name: string;
  sku?: string;
  description?: string;
  price: number;
  quantity: number;
  gstRate: GstRate;
  category: ICategory | string;
  supplier: ISupplier | string;
  lowStockThreshold: number;
  unit: string;
  createdAt: string;
  updatedAt: string;
}

// ─── Purchase ─────────────────────────────────────────────────────────────────
export interface IPurchaseItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
  gstRate: number;
  gstAmount: number;
  total: number;
}

export interface IPurchase {
  _id: string;
  purchaseNumber: string;
  date: string;
  supplier: ISupplier | string;
  supplierName: string;
  supplierInvoiceNumber?: string;
  items: IPurchaseItem[];
  subtotal: number;
  totalGst: number;
  grandTotal: number;
  paymentStatus: 'pending' | 'paid';
  notes?: string;
  createdBy: string;
  createdAt: string;
}

// ─── Invoice ──────────────────────────────────────────────────────────────────
export interface IInvoiceItem {
  productId: string;
  productName: string;
  hsnCode?: string;
  quantity: number;
  unit: string;
  price: number;
  gstRate: number;
  subtotal: number;
  gstAmount: number;
  cgst: number;
  sgst: number;
  igst: number;
  total: number;
}

export interface IInvoice {
  _id: string;
  invoiceNumber: string;
  date: string;
  dueDate?: string;
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  customerAddress?: string;
  customerGstin?: string;
  customerPan?: string;
  customerState?: string;
  contactPerson?: string;
  placeOfSupply?: string;
  poNumber?: string;
  poDate?: string;
  accountManager?: string;
  paymentReceived?: number;
  companyName: string;
  companyGstin: string;
  companyPan?: string;
  companyAddress: string;
  companyEmail?: string;
  companyPhone?: string;
  companyWebsite?: string;
  companyLogo?: string;
  companyTagline?: string;
  isIgst?: boolean;
  items: IInvoiceItem[];
  subtotal: number;
  totalGst: number;
  totalCgst: number;
  totalSgst: number;
  totalIgst?: number;
  grandTotal: number;
  notes?: string;
  termsAndConditions?: string;
  status: 'draft' | 'sent' | 'paid';
  createdBy: string;
  createdAt: string;
}

// ─── Business Profile ────────────────────────────────────────────────────────
export interface IBusinessProfile {
  _id: string;
  name: string;
  gstin?: string;
  pan?: string;
  address?: string;
  email?: string;
  phone?: string;
  website?: string;
  logoBase64?: string;
  tagline?: string;
  termsAndConditions?: string;
  updatedAt: string;
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
export interface IDashboardStats {
  totalSales: number;
  totalPurchases: number;
  inventoryValue: number;
  totalProducts: number;
  lowStockCount: number;
  totalInvoices: number;
  monthlyRevenue: { month: string; sales: number; purchases: number }[];
  topProducts: { name: string; quantity: number; revenue: number }[];
  lowStockProducts: IProduct[];
  recentInvoices: IInvoice[];
}

// ─── API Response ─────────────────────────────────────────────────────────────
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

// ─── Form State ───────────────────────────────────────────────────────────────
export interface ProductFormData {
  name: string;
  sku: string;
  description: string;
  price: number;
  quantity: number;
  gstRate: GstRate;
  category: string;
  supplier: string;
  lowStockThreshold: number;
  unit: string;
}

export interface InvoiceFormItem {
  productId: string;
  productName: string;
  hsnCode?: string;
  quantity: number;
  unit: string;
  price: number;
  gstRate: number;
  subtotal: number;
  gstAmount: number;
  cgst: number;
  sgst: number;
  igst: number;
  total: number;
}

export interface PurchaseFormItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
  gstRate: number;
  gstAmount: number;
  total: number;
}
