export interface UserProfile {
  id: string;
  email: string;
  displayName: string | null;
  orgType: 'INTERNAL' | 'CLIENT';
  role: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
