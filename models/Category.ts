import mongoose, { Document, Schema } from 'mongoose';

export interface ICategoryDoc extends Document {
  name: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

const CategorySchema = new Schema<ICategoryDoc>(
  {
    name: { type: String, required: true, unique: true, trim: true },
    description: { type: String, trim: true },
  },
  { timestamps: true }
);

export default mongoose.models.Category || mongoose.model<ICategoryDoc>('Category', CategorySchema);
