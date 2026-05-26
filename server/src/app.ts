import './config/env';
import path from 'path';
import express from 'express';
import { createServer } from 'http';
import { Server as SocketServer } from 'socket.io';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { connectDB } from './config/db';
import { env } from './config/env';
import { errorHandler } from './middleware/errorHandler.middleware';
import { setupSocket } from './socket/socket.handler';

import authRoutes from './routes/auth.routes';
import businessRoutes from './routes/business.routes';
import botRoutes from './routes/bot.routes';
import kbRoutes from './routes/kb.routes';
import chatRoutes from './routes/chat.routes';
import conversationRoutes from './routes/conversation.routes';
import leadRoutes from './routes/lead.routes';
import analyticsRoutes from './routes/analytics.routes';
import widgetRoutes from './routes/widget.routes';
import billingRoutes from './routes/billing.routes';

const app = express();
app.set('trust proxy', 1); // Trust Render's reverse proxy
const httpServer = createServer(app);
const io = new SocketServer(httpServer, {
    cors: {
          origin: (origin, callback) => {
                  if (!origin || origin === env.CLIENT_URL || /localhost/.test(origin)) {
                            callback(null, true);
                  } else {
                            callback(null, true);
                  }
          },
          credentials: true,
    }
});

app.use(helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
}));
app.use(cors({
    origin: (origin, callback) => {
          if (!origin || origin === env.CLIENT_URL || /localhost/.test(origin)) {
                  callback(null, true);
          } else {
                  callback(null, true);
          }
    },
    credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.use(
    rateLimit({
          windowMs: 15 * 60 * 1000,
          max: 300,
          skip: (req) => req.path === '/health',
    })
  );

app.get('/health', (_req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

app.get('/api/debug/paths', (_req, res) => {
  const candidates = [
    path.resolve(__dirname, '../public/widget.js'),
    path.resolve(process.cwd(), 'public/widget.js'),
  ];
  res.json({
    __dirname,
    cwd: process.cwd(),
    paths: candidates.map(p => ({ path: p, exists: require('fs').existsSync(p) })),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/business', businessRoutes);
app.use('/api/bot', botRoutes);
app.use('/api/kb', kbRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/conversations', conversationRoutes);
app.use('/api/leads', leadRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/', widgetRoutes);
app.use('/api/billing', billingRoutes);

setupSocket(io);

app.use(errorHandler);

// Start server first, then connect to DB
httpServer.listen(env.PORT, () => {
    console.log(`Server running on port ${env.PORT} [${env.NODE_ENV}]`);
    // Connect to MongoDB in background (don't block server startup)
                    connectDB().catch(err => {
                          console.error('Failed to connect to Mong