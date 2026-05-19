import mongoose, { Document, Schema } from 'mongoose';

export interface IMessageSubdoc {
  role: 'user' | 'assistant';
  content: string;
  language?: string;
  timestamp: Date;
}

export interface IConversationDocument extends Document {
  botId: mongoose.Types.ObjectId;
  businessId: mongoose.Types.ObjectId;
  sessionId: string;
  messages: IMessageSubdoc[];
  language?: string;
  resolved: boolean;
  rating?: number;
  leadCaptured: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const MessageSchema = new Schema<IMessageSubdoc>(
  {
    role: { type: String, enum: ['user', 'assistant'], required: true },
    content: { type: String, required: true },
    language: { type: String },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

const ConversationSchema = new Schema<IConversationDocument>(
  {
    botId: { type: Schema.Types.ObjectId, ref: 'Bot', required: true },
    businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
    sessionId: { type: String, required: true },
    messages: { type: [MessageSchema], default: [] },
    language: { type: String },
    resolved: { type: Boolean, default: false },
    rating: { type: Number, min: 1, max: 5 },
    leadCaptured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

ConversationSchema.index({ botId: 1, createdAt: -1 });
ConversationSchema.index({ businessId: 1, createdAt: -1 });
ConversationSchema.index({ sessionId: 1 });

export const Conversation = mongoose.model<IConversationDocument>(
  'Conversation',
  ConversationSchema
);
