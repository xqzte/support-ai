import mongoose, { Document, Schema } from 'mongoose';

export interface IBotDocument extends Document {
  businessId: mongoose.Types.ObjectId;
  name: string;
  avatar?: string;
  primaryColor: string;
  languages: string[];
  tone: 'formal' | 'friendly' | 'casual';
  greeting: string;
  fallbackMessage: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  widgetConfig: {
    position: 'bottom-right' | 'bottom-left';
    size: 'compact' | 'full';
    autoOpenDelay: number;
    excludePages: string[];
    customCSS: string;
  };
}

const BotSchema = new Schema<IBotDocument>(
  {
    businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
    name: { type: String, required: true, trim: true },
    avatar: { type: String },
    primaryColor: { type: String, default: '#059669' },
    languages: {
      type: [String],
      enum: ['english', 'pidgin', 'yoruba', 'hausa'],
      default: ['english'],
    },
    tone: { type: String, enum: ['formal', 'friendly', 'casual'], default: 'friendly' },
    greeting: {
      type: String,
      default: 'Hello! How can I help you today?',
    },
    fallbackMessage: {
      type: String,
      default:
        "I'm sorry, I don't have information about that. Please contact us directly for more help.",
    },
    isActive: { type: Boolean, default: true },
    widgetConfig: {
      position: { type: String, enum: ['bottom-right', 'bottom-left'], default: 'bottom-right' },
      size: { type: String, enum: ['compact', 'full'], default: 'compact' },
      autoOpenDelay: { type: Number, default: 0 },
      excludePages: { type: [String], default: [] },
      customCSS: { type: String, default: '' },
    },
  },
  { timestamps: true }
);

export const Bot = mongoose.model<IBotDocument>('Bot', BotSchema);
