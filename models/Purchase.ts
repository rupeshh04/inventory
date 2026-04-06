import mongoose, { Document, Schema, Types } from 'mongoose';

interface IPurchaseItemDoc {
  productId: Types.ObjectId;
  productName: string;
  quantity: number;
  price: number;
  gstRate: number;
  gstAmount: number;
  total: number;
}

export interface IPurchaseDoc extends Document {
  purchaseNumber: string;
  date: Date;
  supplier: Types.ObjectId;
  supplierName: string;
  supplierInvoiceNumber?: string;
  items: IPurchaseItemDoc[];
  subtotal: number;
  totalGst: number;
  grandTotal: number;
  paymentStatus: 'pending' | 'paid';
  notes?: string;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const PurchaseItemSchema = new Schema<IPurchaseItemDoc>(
  {
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    productName: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 0 },
    gstRate: { type: Number, required: true },
    gstAmount: { type: Number, required: true },
    total: { type: Number, required: true },
  },
  { _id: false }
);

const PurchaseSchema = new Schema<IPurchaseDoc>(
  {
    purchaseNumber: { type: String, required: true, unique: true },
    date: { type: Date, required: true, default: Date.now },
    supplier: { type: Schema.Types.ObjectId, ref: 'Supplier', required: true },
    supplierName: { type: String, required: true },
    supplierInvoiceNumber: { type: String, trim: true },
    items: { type: [PurchaseItemSchema], required: true },
    subtotal: { type: Number, required: true },
    totalGst: { type: Number, required: true },
    grandTotal: { type: Number, required: true },
    paymentStatus: { type: String, enum: ['pending', 'paid'], default: 'pending' },
    notes: { type: String, trim: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

export default mongoose.models.Purchase || mongoose.model<IPurchaseDoc>('Purchase', PurchaseSchema);
