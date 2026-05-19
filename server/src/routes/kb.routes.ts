import { Router } from 'express';
import { uploadKB, getKB, deleteKBChunk } from '../controllers/kb.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);
router.post('/:botId/upload', uploadKB);
router.get('/:botId', getKB);
router.delete('/:botId/chunk/:chunkId', deleteKBChunk);

export default router;
