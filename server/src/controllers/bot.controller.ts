import { Response, NextFunction } from 'express';
import { z } from 'zod';
import mongoose from 'mongoose';
import { Bot } from '../models/Bot';
import { Business } from '../models/Business';
import { KnowledgeBase } from '../models/KnowledgeBase';
import { AppError } from '../middleware/errorHandler.middleware';
import { AuthRequest } from '../middleware/auth.middleware';

const botSchema = z.object({
  name: z.string().min(1).max(100),
  avatar: z.string().optional(),
  primaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default('#059669'),
  languages: z.array(z.enum(['english', 'pidgin', 'yoruba', 'hausa'])).min(1),
  tone: z.enum(['formal', 'friendly', 'casual']).default('friendly'),
  greeting: z.string().min(1).max(500),
  fallbackMessage: z.string().min(1).max(500),
  isActive: z.boolean().optional(),
  widgetConfig: z.object({
    position: z.enum(['bottom-right', 'bottom-left']).optional(),
    size: z.enum(['compact', 'full']).optional(),
    autoOpenDelay: z.number().min(0).max(30).optional(),
    excludePages: z.array(z.string()).optional(),
    customCSS: z.string().max(5000).optional(),
  }).optional(),
});

const PLAN_BOT_LIMITS: Record<string, number> = {
  free: 1,
  pro: 5,
  enterprise: Infinity,
};

export async function createBot(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = botSchema.parse(req.body);

    const business = await Business.findById(req.businessId);
    if (!business) throw new AppError('Business not found', 404);

    const botCount = await Bot.countDocuments({ businessId: req.businessId });
    const limit = PLAN_BOT_LIMITS[business.plan] ?? 1;

    if (botCount >= limit) {
      const msg =
        business.plan === 'free'
          ? 'Free plan allows 1 bot. Upgrade to Pro for up to 5 bots.'
          : `Your ${business.plan} plan allows a maximum of ${limit} bots.`;
      throw new AppError(msg, 403);
    }

    const bot = await Bot.create({
      ...data,
      businessId: new mongoose.Types.ObjectId(req.businessId!),
    });
    res.status(201).json({ success: true, data: bot });
  } catch (err) {
    next(err);
  }
}

export async function listBots(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const bots = await Bot.find({ businessId: req.businessId }).sort({ createdAt: -1 });
    res.json({ success: true, data: bots });
  } catch (err) {
    next(err);
  }
}

export async function getBot(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const bot = await Bot.findOne({ _id: req.params.botId, businessId: req.businessId });
    if (!bot) throw new AppError('Bot not found', 404);
    res.json({ success: true, data: bot });
  } catch (err) {
    next(err);
  }
}

export async function updateBot(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = botSchema.partial().parse(req.body);
    const bot = await Bot.findOneAndUpdate(
      { _id: req.params.botId, businessId: req.businessId },
      { $set: data },
      { new: true, runValidators: true }
    );
    if (!bot) throw new AppError('Bot not found', 404);
    res.json({ success: true, data: bot });
  } catch (err) {
    next(err);
  }
}

export async function deleteBot(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const bot = await Bot.findOneAndDelete({ _id: req.params.botId, businessId: req.businessId });
    if (!bot) throw new AppError('Bot not found', 404);
    res.json({ success: true, message: 'Bot deleted' });
  } catch (err) {
    next(err);
  }
}

export async function getBotHealth(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const bot = await Bot.findOne({ _id: req.params.botId, businessId: req.businessId });
    if (!bot) throw new AppError('Bot not found', 404);

    const kb = await KnowledgeBase.findOne({ botId: bot._id });
    const chunksCount = kb?.chunks?.length ?? 0;

    let status: 'online' | 'degraded' | 'offline' = 'offline';
    const issues: string[] = [];

    if (!bot.isActive) {
      status = 'offline';
      issues.push('Bot is deactivated');
    } else if (chunksCount === 0) {
      status = 'degraded';
      issues.push('No knowledge base — bot will only give fallback responses');
    } else {
      status = 'online';
    }

    res.json({
      success: true,
      data: { status, issues, lastKBUpdate: kb?.lastUpdated ?? null, chunksCount, isActive: bot.isActive },
    });
  } catch (err) {
    next(err);
  }
}
