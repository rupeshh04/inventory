import mongoose, { Document, Schema } from 'mongoose';

export interface ISupplierDoc extends Document {
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  gstin?: string;
  createdAt: Date;
  updatedAt: Date;
}

const SupplierSchema = new Schema<ISupplierDoc>(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
    },
    phone: { type: String, trim: true },
    address: { type: String, trim: true },
    gstin: {
      type: String,
      trim: true,
      uppercase: true,
      match: [/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/, 'Invalid GSTIN format'],
    },
  },
  { timestamps: true }
);

export default mongoose.models.Supplier || mongoose.model<ISupplierDoc>('Supplier', SupplierSchema);
