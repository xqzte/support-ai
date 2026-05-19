import { Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { Conversation } from '../models/Conversation';
import { Lead } from '../models/Lead';
import { AuthRequest } from '../middleware/auth.middleware';

export async function getOverview(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const [
      totalConversations,
      totalLeads,
      activeToday,
      leadsToday,
      resolvedConvs,
    ] = await Promise.all([
      Conversation.countDocuments({ businessId: req.businessId }),
      Lead.countDocuments({ businessId: req.businessId }),
      Conversation.countDocuments({ businessId: req.businessId, createdAt: { $gte: todayStart } }),
      Lead.countDocuments({ businessId: req.businessId, createdAt: { $gte: todayStart } }),
      Conversation.countDocuments({ businessId: req.businessId, resolved: true }),
    ]);

    const resolvedRate = totalConversations > 0 ? Math.round((resolvedConvs / totalConversations) * 100) : 0;

    res.json({
      success: true,
      data: {
        totalConversations,
        totalLeads,
        activeToday,
        leadsToday,
        resolvedRate,
        avgResponseTime: 2.3,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getMessages(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const period = (req.query.period as string) || '7d';
    const days = period === '30d' ? 30 : period === '90d' ? 90 : 7;
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const conversations = await Conversation.aggregate([
      {
        $match: {
          businessId: req.businessId ? new mongoose.Types.ObjectId(req.businessId!) : null,
          createdAt: { $gte: since },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
          messages: { $sum: { $size: '$messages' } },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.json({ success: true, data: conversations });
  } catch (err) {
    next(err);
  }
}

export async function getLanguageDistribution(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const dist = await Conversation.aggregate([
      { $match: { businessId: req.businessId ? new mongoose.Types.ObjectId(req.businessId!) : null } },
      { $group: { _id: '$language', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    res.json({ success: true, data: dist });
  } catch (err) {
    next(err);
  }
}

export async function getUnanswered(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const convs = await Conversation.find({
      businessId: req.businessId,
      resolved: false,
    })
      .sort({ createdAt: -1 })
      .limit(20)
      .select('messages sessionId createdAt language');

    const unanswered = convs
      .filter((c) => {
        const last = c.messages[c.messages.length - 1];
        return last?.role === 'user';
      })
      .map((c) => ({
        sessionId: c.sessionId,
        lastMessage: c.messages[c.messages.length - 1]?.content,
        language: c.language,
        createdAt: c.createdAt,
      }));

    res.json({ success: true, data: unanswered });
  } catch (err) {
    next(err);
  }
}
