import { KnowledgeBase } from '../models/KnowledgeBase';
import { generateEmbedding } from './ai.service';
import { cosineSimilarity } from '../utils/language.util';
import mongoose from 'mongoose';

const CHUNK_SIZE = 512;
const CHUNK_OVERLAP = 64;
const TOP_K = 4;

export function chunkText(text: string): string[] {
  const words = text.split(/\s+/);
  const chunks: string[] = [];

  for (let i = 0; i < words.length; i += CHUNK_SIZE - CHUNK_OVERLAP) {
    const chunk = words.slice(i, i + CHUNK_SIZE).join(' ');
    if (chunk.trim()) chunks.push(chunk);
    if (i + CHUNK_SIZE >= words.length) break;
  }

  if (chunks.length === 0 && text.trim()) {
    chunks.push(text.trim());
  }

  return chunks;
}

export async function upsertKnowledgeBase(
  botId: string,
  businessId: string,
  text: string,
  source?: string
): Promise<void> {
  const chunks = chunkText(text);

  const chunksWithEmbeddings = await Promise.all(
    chunks.map(async (chunkText) => {
      const embedding = await generateEmbedding(chunkText);
      return { text: chunkText, embedding, source };
    })
  );

  await KnowledgeBase.findOneAndUpdate(
    { botId: new mongoose.Types.ObjectId(botId) },
    {
      $push: { chunks: { $each: chunksWithEmbeddings } },
      businessId: new mongoose.Types.ObjectId(businessId),
      lastUpdated: new Date(),
    },
    { upsert: true, new: true }
  );
}

export async function replaceKnowledgeBase(
  botId: string,
  businessId: string,
  text: string,
  source?: string
): Promise<void> {
  const chunks = chunkText(text);

  const chunksWithEmbeddings = await Promise.all(
    chunks.map(async (chunkText) => {
      const embedding = await generateEmbedding(chunkText);
      return { text: chunkText, embedding, source };
    })
  );

  await KnowledgeBase.findOneAndUpdate(
    { botId: new mongoose.Types.ObjectId(botId) },
    {
      chunks: chunksWithEmbeddings,
      businessId: new mongoose.Types.ObjectId(businessId),
      lastUpdated: new Date(),
    },
    { upsert: true, new: true }
  );
}

export async function retrieveRelevantChunks(
  botId: string,
  query: string
): Promise<string> {
  const queryEmbedding = await generateEmbedding(query);

  const kb = await KnowledgeBase.findOne({ botId: new mongoose.Types.ObjectId(botId) });
  if (!kb || kb.chunks.length === 0) return '';

  const scored = kb.chunks.map((chunk) => ({
    text: chunk.text,
    score: queryEmbedding.length > 0
      ? cosineSimilarity(queryEmbedding, chunk.embedding)
      : 0,
  }));

  scored.sort((a, b) => b.score - a.score);

  return scored
    .slice(0, TOP_K)
    .filter((c) => c.score > 0.3 || queryEmbedding.length === 0)
    .map((c) => c.text)
    .join('\n\n');
}

export async function deleteChunk(botId: string, chunkId: string): Promise<void> {
  await KnowledgeBase.updateOne(
    { botId: new mongoose.Types.ObjectId(botId) },
    { $pull: { chunks: { _id: new mongoose.Types.ObjectId(chunkId) } } }
  );
}
