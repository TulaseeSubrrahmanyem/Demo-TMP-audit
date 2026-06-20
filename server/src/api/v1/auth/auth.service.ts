import prisma from '../../../lib/prisma';
import { ApiError } from '../../../utils/ApiError';
import type { UserProfile } from './auth.types';

export async function getProfile(supabaseUserId: string): Promise<UserProfile> {
  const user = await prisma.user.findUnique({
    where: { id: supabaseUserId },
  });

  if (!user) throw new ApiError('USER_NOT_PROVISIONED');
  if (!user.isActive) throw new ApiError('USER_INACTIVE');

  return user as UserProfile;
}
