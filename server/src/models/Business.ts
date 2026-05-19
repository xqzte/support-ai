import mongoose, { Document, Schema } from 'mongoose';

export interface IBusinessDocument extends Document {
  ownerId: mongoose.Types.ObjectId;
  name: string;
  logo?: string;
  industry: string;
  email: string;
  phone: string;
  website?: string;
  address?: string;
  plan: 'free' | 'pro' | 'enterprise';
  createdAt: Date;
  updatedAt: Date;
}

const BusinessSchema = new Schema<IBusinessDocument>(
  {
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true, trim: true },
    logo: { type: String },
    industry: { type: String, required: true },
    email: { type: String, required: true, lowercase: true },
    phone: { type: String, required: true },
    website: { type: String },
    address: { type: String },
    plan: { type: String, enum: ['free', 'pro', 'enterprise'], default: 'free' },
  },
  { timestamps: true }
);

export const Business = mongoose.model<IBusinessDocument>('Business', BusinessSchema);
