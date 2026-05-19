import mongoose, { Document, Schema } from 'mongoose';

export interface ILeadDocument extends Document {
  businessId: mongoose.Types.ObjectId;
  conversationId?: mongoose.Types.ObjectId;
  name?: string;
  phone?: string;
  email?: string;
  source: 'widget' | 'api';
  status: 'new' | 'contacted' | 'converted';
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const LeadSchema = new Schema<ILeadDocument>(
  {
    businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
    conversationId: { type: Schema.Types.ObjectId, ref: 'Conversation' },
    name: { type: String, trim: true },
    phone: { type: String, trim: true },
    email: { type: String, lowercase: true, trim: true },
    source: { type: String, enum: ['widget', 'api'], default: 'widget' },
    status: { type: String, enum: ['new', 'contacted', 'converted'], default: 'new' },
    notes: { type: String },
  },
  { timestamps: true }
);

LeadSchema.index({ businessId: 1, createdAt: -1 });
LeadSchema.index({ status: 1 });

export const Lead = mongoose.model<ILeadDocument>('Lead', LeadSchema);
