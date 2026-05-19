import { Router } from 'express';
import { listConversations, getConversation, rateConversation } from '../controllers/conversation.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);
router.get('/', listConversations);
router.get('/:id', getConversation);
router.post('/:id/rate', rateConversation);

export default router;
