import { Router } from 'express';
import { createBot, listBots, getBot, updateBot, deleteBot, getBotHealth } from '../controllers/bot.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);
router.get('/list', listBots);
router.post('/create', createBot);
router.get('/:botId/health', getBotHealth);
router.get('/:botId', getBot);
router.put('/:botId', updateBot);
router.delete('/:botId', deleteBot);

export default router;
