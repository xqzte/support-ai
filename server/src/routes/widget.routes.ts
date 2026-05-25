import { Router, Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { Bot } from '../models/Bot';

const router = Router();

function getWidgetPath(): string | null {
  // Try multiple possible locations
  const candidates = [
    path.resolve(__dirname, '../../public/widget.js'),      // server/dist -> server/public
    path.resolve(__dirname, '../../../widget/dist/widget.js'), // project root widget/dist
    path.resolve(process.cwd(), 'public/widget.js'),        // cwd/public
    path.resolve(process.cwd(), '../widget/dist/widget.js'), // cwd/../widget/dist
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return null;
}

// Generic widget script — botId comes from data-bot-id attribute
router.get('/widget.js', (_req: Request, res: Response): void => {
  const widgetPath = getWidgetPath();
  if (!widgetPath) {
    res.status(503).send('// Widget not found. Checked multiple paths.');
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

    const widgetPath = getWidgetPath();
    if (!widgetPath) {
      