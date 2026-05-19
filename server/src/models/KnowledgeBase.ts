import mongoose, { Document, Schema } from 'mongoose';

export interface IChunk {
  _id: mongoose.Types.ObjectId;
  text: string;
  embedding: number[];
  source?: string;
}

export interface IKnowledgeBaseDocument extends Document {
  botId: mongoose.Types.ObjectId;
  businessId: mongoose.Types.ObjectId;
  chunks: IChunk[];
  lastUpdated: Date;
}

const ChunkSchema = new Schema<IChunk>({
  text: { type: String, required: true },
  embedding: { type: [Number], default: [] },
  source: { type: String },
});

const KnowledgeBaseSchema = new Schema<IKnowledgeBaseDocument>(
  {
    botId: { type: Schema.Types.ObjectId, ref: 'Bot', required: true, unique: true },
    businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
    chunks: { type: [ChunkSchema], default: [] },
    lastUpdated: { type: Date, default: Date.now },
  },
  { timestamps: false }
);


export const KnowledgeBase = mongoose.model<IKnowledgeBaseDocument>(
  'KnowledgeBase',
  KnowledgeBaseSchema
);
