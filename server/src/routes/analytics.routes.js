import { Router } from 'express';
import {
  getOverviewAnalytics,
  getWeeklyAnalytics
} from '../controllers/analytics.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = Router();

router.use(requireAuth);

router.get('/overview', getOverviewAnalytics);
router.get('/weekly', getWeeklyAnalytics);

export default router;
