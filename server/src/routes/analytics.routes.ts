import { Router } from 'express';
import { getOverview, getMessages, getLanguageDistribution, getUnanswered } from '../controllers/analytics.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);
router.get('/overview', getOverview);
router.get('/messages', getMessages);
router.get('/languages', getLanguageDistribution);
router.get('/unanswered', getUnanswered);

export default router;
