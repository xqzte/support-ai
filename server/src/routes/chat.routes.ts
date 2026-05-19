import { Router } from 'express';
import { getBotConfigEndpoint } from '../controllers/chat.controller';
import rateLimit from 'express-rate-limit';

const chatLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  message: { success: false, message: 'Too many requests' },
});

const router = Router();

router.get('/config/:botId', chatLimiter, getBotConfigEndpoint);

export default router;
