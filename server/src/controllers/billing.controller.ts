import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { Business } from '../models/Business';
import { Bot } from '../models/Bot';
import { Conversation } from '../models/Conversation';
import { AppError } from '../middleware/errorHandler.middleware';
import { AuthRequest } from '../middleware/auth.middleware';

const upgradeSchema = z.object({
  plan: z.enum(['pro', 'enterprise']),
});

const PLAN_LIMITS = {
  free: { bots: 1, chats: 500 },
  pro: { bots: 5, chats: 5000 },
  enterprise: { bots: null, chats: null },
} as const;

export async function getBillingInfo(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const business = await Business.findById(req.businessId);
    if (!business) throw new AppError('Business not found', 404);

    const botCount = await Bot.countDocuments({ businessId: req.businessId });

    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const monthlyChats = await Conversation.countDocuments({
      businessId: req.businessId,
      createdAt: { $gte: startOfMonth },
    });

    const limits = PLAN_LIMITS[business.plan];

    res.json({
      success: true,
      data: {
        plan: business.plan,
        businessName: business.name,
        usage: {
          bots: { used: botCount, limit: limits.bots },
          chats: { used: monthlyChats, limit: limits.chats },
        },
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function upgradePlan(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { plan } = upgradeSchema.parse(req.body);

    const business = await Business.findByIdAndUpdate(
      req.businessId,
      { $set: { plan } },
      { new: true }
    );
    if (!business) throw new AppError('Business not found', 404);

    res.json({ success: true, data: { plan: business.plan, businessName: business.name } });
  } catch (err) {
    next(err);
  }
}

export async function downgradePlan(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const business = await Business.findByIdAndUpdate(
      req.businessId,
      { $set: { plan: 'free' } },
      { new: true }
    );
    if (!business) throw new AppError('Business not found', 404);

    res.json({ success: true, data: { plan: business.plan } });
  } catch (err) {
    next(err);
  }
}
