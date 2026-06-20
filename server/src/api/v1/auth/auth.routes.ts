import { Router } from 'express';
import { authMiddleware } from '../../../middleware/auth.middleware';
import { me } from './auth.controller';

const router = Router();

// Login, logout, and refresh are Supabase-handled — no Express routes needed.
// The browser talks directly to Supabase for auth operations.
router.get('/me', authMiddleware, me);

export default router;
