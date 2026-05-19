import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { getBotConfig } from '../services/chat.service';
import { AppError } from '../middleware/errorHandler.middleware';

const messageSchema = z.object({
  botId: z.string().min(1),
  sessionId: z.string().min(1),
  message: z.string().min(1).max(2000),
});

export async function getBotConfigEndpoint(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const config = await getBotConfig(req.params.botId);
    if (!config) throw new AppError('Bot not found or inactive', 404);
    res.json({ success: true, data: config });
  } catch (err) {
    next(err);
  }
}

export async function sendMessage(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    messageSchema.parse(req.body);
    res.status(400).json({
      success: false,
      message: 'Use Socket.IO for real-time chat',
    });
  } catch (err) {
    next(err);
  }
}
