import { Router } from 'express';
import {
  getNotes,
  upsertNote,
  updateNote,
  deleteNote
} from '../controllers/note.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = Router();

router.use(requireAuth);

router.get('/', getNotes);
router.post('/', upsertNote);
router.put('/:id', updateNote);
router.delete('/:id', deleteNote);

export default router;
