import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { Conversation } from '../models/Conversation';
import { AppError } from '../middleware/errorHandler.middleware';
import { AuthRequest } from '../middleware/auth.middleware';

const rateSchema = z.object({ rating: z.number().min(1).max(5) });

export async function listConversations(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const botId = req.query.botId as string | undefined;

    const filter: Record<string, unknown> = { businessId: req.businessId };
    if (botId) filter.botId = botId;

    const [conversations, total] = await Promise.all([
      Conversation.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('botId', 'name primaryColor'),
      Conversation.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: conversations,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
}

export async function getConversation(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const conv = await Conversation.findOne({
      _id: req.params.id,
      businessId: req.businessId,
    }).populate('botId', 'name primaryColor');
    if (!conv) throw new AppError('Conversation not found', 404);
    res.json({ success: true, data: conv });
  } catch (err) {
    next(err);
  }
}

export async function rateConversation(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { rating } = rateSchema.parse(req.body);
    const conv = await Conversation.findOneAndUpdate(
      { _id: req.params.id, businessId: req.businessId },
      { rating },
      { new: true }
    );
    if (!conv) throw new AppError('Conversation not found', 404);
    res.json({ success: true, data: conv });
  } catch (err) {
    next(err);
  }
}
