import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IProductDoc extends Document {
  name: string;
  sku?: string;
  description?: string;
  price: number;
  quantity: number;
  gstRate: 0 | 5 | 12 | 18 | 28;
  category: Types.ObjectId;
  supplier: Types.ObjectId;
  lowStockThreshold: number;
  unit: string;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema = new Schema<IProductDoc>(
  {
    name: { type: String, required: true, trim: true },
    sku: { type: String, trim: true, uppercase: true },
    description: { type: String, trim: true },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 0, default: 0 },
    gstRate: { type: Number, enum: [0, 5, 12, 18, 28], required: true },
    category: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
    supplier: { type: Schema.Types.ObjectId, ref: 'Supplier', required: true },
    lowStockThreshold: { type: Number, default: 5, min: 0 },
    unit: { type: String, default: 'pcs', trim: true },
  },
  { timestamps: true }
);

ProductSchema.index({ name: 'text', sku: 'text' });

export default mongoose.models.Product || mongoose.model<IProductDoc>('Product', ProductSchema);
