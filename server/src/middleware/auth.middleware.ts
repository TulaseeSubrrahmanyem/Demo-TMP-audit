import { Request, Response, NextFunction } from 'express';
import { supabase } from '../lib/supabase';
import { getProfile } from '../api/v1/auth/auth.service';
import { ApiError } from '../utils/ApiError';

export async function authMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      throw new ApiError('UNAUTHORIZED');
    }

    const token = authHeader.slice(7);
    const { data: { user }, error } = await supabase.auth.getUser(token);

    if (error || !user) {
      throw new ApiError('TOKEN_INVALID');
    }

    const profile = await getProfile(user.id);

    req.user = {
      id:          profile.id,
      email:       profile.email,
      displayName: profile.displayName,
      orgType:     profile.orgType,
      role:        profile.role,
      isActive:    profile.isActive,
    };

    next();
  } catch (err) {
    next(err);
  }
}

// Checks req.user.role after authMiddleware has run.
// Usage: router.get('/admin-only', authMiddleware, requireRole('ADMIN'), controller)
export function requireRole(...roles: string[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user || !roles.includes(req.user.role)) {
      next(new ApiError('FORBIDDEN'));
      return;
    }
    next();
  };
}
