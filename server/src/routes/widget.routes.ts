import { Router, Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { Bot } from '../models/Bot';

const router = Router();

// Load widget bundle into memory at startup for reliable serving
let widgetBundle: string | null = null;
const candidates = [
  path.resolve(__dirname, '../../public/widget.js'),
  path.resolve(process.cwd(), 'public/widget.js'),
  path.resolve(__dirname, '../../../widget/dist/widget.js'),
  path.resolve(process.cwd(), '../widget/dist/widget.js'),
];

for (const p of candidates) {
  if (fs.existsSync(p)) {
    widgetBundle = fs.readFileSync(p, 'utf-8');
    console.log('[Widget] Loaded from:', p, `(${(widgetBundle.length / 1024).toFixed(1)}KB)`);
    break;
  }
}

if (!widgetBundle) {
  console.warn('[Widget] Not found. Checked:', candidates.join(', '));
}

function serveWidget(_req: Request, res: Response): void {
  if (!widgetBundle) {
    res.status(503).setHeader('Content-Type', 'application/javascript');
    res.send('// Widget bundle not available. Contact support.');
    return;
  }
  res.setHeader('Content-Type', 'application/javascript');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.send(widgetBundle);
}

// Generic widget script — botId comes from data-bot-id attribute on the script tag
router.get('/widget.js', serveWidget);

// Bot-specific widget (legacy format)
router.get('/widget/:botId.js', async (req: Request, res: Response): Promise<void> => {
  try {
    const bot = await Bot.findById(req.params.botId);
    if (!bot || !bot.isActive) {
      res.status(404).setHeader('Content-Type', 'application/javascript');
      res.send('// Bot not found or inactive');
      return;
    }
    serveWidget(req, res);
  } catch (err) {
    res.status(500).setHeader('Content-Type', 'application/javascript');
    res.send('// Internal error');
  }
});

// Debug endpoint to help diagnose path issues
router.get('/widget/debug', (_req: Request, res: Response): void => {
  res.json({
    loaded: !!widgetBundle,
    bundleSize: widgetBundle ? widgetBundle.length : 0,
    dirname: __dirname,
    cwd: process.cwd(),
    candidatesChecked: candidates.map(p => ({ path: p, exists: fs.existsSync(p) })),
  });
});

export default router;
