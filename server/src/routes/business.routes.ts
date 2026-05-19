import { Router } from 'express';
import { getProfile, updateProfile } from '../controllers/business.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);
router.get('/profile', getProfile);
router.put('/profile', updateProfile);

export default router;
