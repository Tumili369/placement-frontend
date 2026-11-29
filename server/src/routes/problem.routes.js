import { Router } from 'express';
import {
  getProblems,
  getProblemById,
  createProblem,
  updateProblem,
  deleteProblem,
  upsertAttempt
} from '../controllers/problem.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = Router();

// All problem routes require authentication
router.use(requireAuth);

router.get('/', getProblems);
router.post('/', createProblem);
router.get('/:id', getProblemById);
router.put('/:id', updateProblem);
router.delete('/:id', deleteProblem);

// Attempt tracking endpoint
router.post('/attempts', upsertAttempt);

export default router;
