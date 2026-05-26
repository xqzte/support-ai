import { Response, NextFunction } from 'express';
import { z } from 'zod';
import mongoose from 'mongoose';
import { KnowledgeBase } from '../models/KnowledgeBase';
import { Bot } from '../models/Bot';
import { upsertKnowledgeBase, replaceKnowledgeBase, deleteChunk } from '../services/kb.service';
import { generateEmbedding } from '../services/ai.service';
import { AppError } from '../middleware/errorHandler.middleware';
import { AuthRequest } from '../middleware/auth.middleware';

const uploadSchema = z.object({
  text: z.string().min(1),
  source: z.string().optional(),
  replace: z.boolean().optional().default(false),
});

export async function uploadKB(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { text, source, replace } = uploadSchema.parse(req.body);
    const { botId } = req.params;

    const bot = await Bot.findOne({ _id: botId, businessId: req.businessId });
    if (!bot) throw new AppError('Bot not found', 404);

    if (replace) {
      await replaceKnowledgeBase(botId, req.businessId!, text, source);
    } else {
      await upsertKnowledgeBase(botId, req.businessId!, text, source);
    }

    const kb = await KnowledgeBase.findOne({ botId });
    res.json({ success: true, data: { chunksCount: kb?.chunks.length ?? 0 } });
  } catch (err) {
    next(err);
  }
}

export async function getKB(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const kb = await KnowledgeBase.findOne({ botId: req.params.botId }).select('-chunks.embedding');
    if (!kb) {
      res.json({ success: true, data: { chunks: [], lastUpdated: null } });
      return;
    }
    res.json({ success: true, data: kb });
  } catch (err) {
    next(err);
  }
}

export async function deleteKBChunk(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    await deleteChunk(req.params.botId, req.params.chunkId);
    res.json({ success: true, message: 'Chunk deleted' });
  } catch (err) {
    next(err);
  }
}

export async function updateKBChunk(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { text } = z.object({ text: z.string().min(1) }).parse(req.body);
    const { botId, chunkId } = req.params;

    const bot = await Bot.findOne({ _id: botId, businessId: req.businessId });
    if (!bot) throw new AppError('Bot not found', 404);

    const embedding = await generateEmbedding(text);

    await KnowledgeBase.updateOne(
      { botId: new mongoose.Types.ObjectId(botId), 'chunks._id': new mongoose.Types.ObjectId(chunkId) },
      { $set: { 'chunks.$.text': text, 'chunks.$.embedding': embedding, lastUpdated: new Date() } }
    );

    res.json({ success: true, message: 'Chunk updated' });
  } catch (err) {
    next(err);
  }
}
