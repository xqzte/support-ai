import { Router, Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { Bot } from '../models/Bot';

const router = Router();

// Load widget bundle into memory at startup for reliable serving on Render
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

// Bot-specific widget (legacy URL format)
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

// Test page — opens a blank page with the widget loaded
router.get('/widget/test/:botId', async (req: Request, res: Response): Promise<void> => {
  const { botId } = req.params;
  const bot = await Bot.findById(botId).catch(() => null);
  const botName = bot?.name ?? '(unknown bot)';

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Widget Test — SupportAI</title>
  <style>
    body { font-family: sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 100vh; margin: 0; background: #f9fafb; }
    h1 { color: #111827; }
    p { color: #6b7280; }
    .badge { display: inline-block; background: #d1fae5; color: #065f46; font-size: 13px; padding: 4px 12px; border-radius: 999px; font-weight: 600; margin-top: 8px; }
  </style>
</head>
<body>
  <h1>Widget Test Page</h1>
  <p>Your chatbot widget should appear in the bottom-right corner.</p>
  <p class="badge">Bot: ${botName}</p>
  <script src="/widget.js" data-bot-id="${botId}"></script>
</body>
</html>`;

  res.setHeader('Content-Type', 'text/html');
  res.send(html);
});

// Debug endpoint — check paths on Render
router.get('/widget/debug', (_req: Request, res: Response): void => {
  res.json({
    loaded: !!widgetBundle,
    bundleSize: widgetBundle ? widgetBundle.length : 0,
    dirname: __dirname,
    cwd: process.cwd(),
    candidatesChecked: candidates.map((p) => ({ path: p, exists: fs.existsSync(p) })),
  });
});

export default router;
