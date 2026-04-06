import mongoose, { Document, Schema, Types } from 'mongoose';

interface IInvoiceItemDoc {
  productId: Types.ObjectId;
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

export interface IInvoiceDoc extends Document {
  invoiceNumber: string;
  date: Date;
  dueDate?: Date;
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
  poDate?: Date;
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
  items: IInvoiceItemDoc[];
  subtotal: number;
  totalGst: number;
  totalCgst: number;
  totalSgst: number;
  totalIgst: number;
  grandTotal: number;
  notes?: string;
  termsAndConditions?: string;
  status: 'draft' | 'sent' | 'paid';
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const InvoiceItemSchema = new Schema<IInvoiceItemDoc>(
  {
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    productName: { type: String, required: true },
    hsnCode: { type: String, trim: true },
    quantity: { type: Number, required: true, min: 1 },
    unit: { type: String, default: 'pcs' },
    price: { type: Number, required: true, min: 0 },
    gstRate: { type: Number, required: true },
    subtotal: { type: Number, required: true },
    gstAmount: { type: Number, required: true },
    cgst: { type: Number, required: true },
    sgst: { type: Number, required: true },
    igst: { type: Number, required: true, default: 0 },
    total: { type: Number, required: true },
  },
  { _id: false }
);

const InvoiceSchema = new Schema<IInvoiceDoc>(
  {
    invoiceNumber: { type: String, required: true, unique: true },
    date: { type: Date, required: true, default: Date.now },
    dueDate: { type: Date },
    customerName: { type: String, required: true, trim: true },
    customerEmail: { type: String, trim: true, lowercase: true },
    customerPhone: { type: String, trim: true },
    customerAddress: { type: String, trim: true },
    customerGstin: { type: String, trim: true, uppercase: true },
    customerPan: { type: String, trim: true, uppercase: true },
    customerState: { type: String, trim: true },
    contactPerson: { type: String, trim: true },
    placeOfSupply: { type: String, trim: true },
    poNumber: { type: String, trim: true },
    poDate: { type: Date },
    accountManager: { type: String, trim: true },
    paymentReceived: { type: Number, default: 0 },
    companyName: { type: String, required: true },
    companyGstin: { type: String, required: true },
    companyPan: { type: String, trim: true, uppercase: true },
    companyAddress: { type: String, required: true },
    companyEmail: { type: String, trim: true },
    companyPhone: { type: String, trim: true },
    companyWebsite: { type: String, trim: true },
    companyLogo: { type: String },
    companyTagline: { type: String, trim: true },
    isIgst: { type: Boolean, default: false },
    items: { type: [InvoiceItemSchema], required: true },
    subtotal: { type: Number, required: true },
    totalGst: { type: Number, required: true },
    totalCgst: { type: Number, required: true },
    totalSgst: { type: Number, required: true },
    totalIgst: { type: Number, required: true, default: 0 },
    grandTotal: { type: Number, required: true },
    notes: { type: String, trim: true },
    termsAndConditions: { type: String, trim: true },
    status: { type: String, enum: ['draft', 'sent', 'paid'], default: 'draft' },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

export default mongoose.models.Invoice || mongoose.model<IInvoiceDoc>('Invoice', InvoiceSchema);
