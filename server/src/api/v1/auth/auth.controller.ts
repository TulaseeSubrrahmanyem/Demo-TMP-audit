import { Request, Response } from 'express';
import { ApiResponse } from '../../../utils/ApiResponse';

// Login, logout, and token refresh are handled by Supabase Auth directly in the browser.
// This controller only exposes the app's user profile from Prisma (GET /me).
// See: docs/architecture/decisions/adr-002-supabase-auth.md

export function me(req: Request, res: Response): void {
  res.status(200).json(ApiResponse.ok(req.user));
}
