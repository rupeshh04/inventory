import mongoose, { Document, Schema } from 'mongoose';

export interface IBusinessProfileDoc extends Document {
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
  updatedAt: Date;
}

const BusinessProfileSchema = new Schema<IBusinessProfileDoc>(
  {
    name: { type: String, required: true, trim: true, default: 'My Business' },
    gstin: { type: String, trim: true },
    pan: { type: String, trim: true, uppercase: true },
    address: { type: String, trim: true },
    email: { type: String, trim: true, lowercase: true },
    phone: { type: String, trim: true },
    website: { type: String, trim: true },
    logoBase64: { type: String },
    tagline: { type: String, trim: true },
    termsAndConditions: { type: String, trim: true },
  },
  { timestamps: true }
);

export default mongoose.models.BusinessProfile ||
  mongoose.model<IBusinessProfileDoc>('BusinessProfile', BusinessProfileSchema);
