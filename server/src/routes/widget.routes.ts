import { Router, Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { Bot } from '../models/Bot';

const router = Router();

// Generic widget script — botId comes from data-bot-id attribute
router.get('/widget.js', (_req: Request, res: Response): void => {
  const widgetPath = path.resolve(__dirname, '../../../widget/dist/widget.js');
  if (!fs.existsSync(widgetPath)) {
    res.status(503).send('// Widget not built. Run: npm run build --workspace=widget');
    return;
  }
  res.setHeader('Content-Type', 'application/javascript');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.sendFile(widgetPath);
});

router.get('/widget/:botId.js', async (req: Request, res: Response): Promise<void> => {
  try {
    const bot = await Bot.findById(req.params.botId);
    if (!bot || !bot.isActive) {
      res.status(404).send('// Bot not found');
      return;
    }

    const widgetPath = path.resolve(__dirname, '../../../widget/dist/widget.js');

    if (!fs.existsSync(widgetPath)) {
      res.status(503).send('// Widget not built. Run: npm run build --workspace=widget');
      return;
    }

    res.setHeader('Content-Type', 'application/javascript');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.sendFile(widgetPath);
  } catch (err) {
    res.status(500).send('// Internal error');
  }
});

export default router;
