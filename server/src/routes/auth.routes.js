import { Router } from 'express';
import {
  register,
  login,
  getMe,
  logout,
  changePassword
} from '../controllers/auth.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = Router();

// Public routes
router.post('/register', register);
router.post('/login', login);
router.post('/logout', logout);

// Protected routes (requires valid HTTP-only cookie or Bearer token)
router.get('/me', requireAuth, getMe);
router.put('/change-password', requireAuth, changePassword);

export default router;
