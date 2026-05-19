import { Router } from 'express';
import { listLeads, updateLead, exportLeadsCSV } from '../controllers/lead.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);
router.get('/', listLeads);
router.get('/export/csv', exportLeadsCSV);
router.put('/:id', updateLead);

export default router;
