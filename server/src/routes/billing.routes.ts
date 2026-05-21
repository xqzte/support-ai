import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import { getBillingInfo, upgradePlan, downgradePlan } from '../controllers/billing.controller';

const router = Router();

router.use(authenticate);

router.get('/info', getBillingInfo);
router.post('/upgrade', upgradePlan);
router.post('/downgrade', downgradePlan);

export default router;
