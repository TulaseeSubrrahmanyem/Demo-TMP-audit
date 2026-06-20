import 'express';

declare module 'express' {
  interface Request {
    user?: {
      id: string;
      email: string;
      displayName: string | null;
      orgType: 'INTERNAL' | 'CLIENT';
      role: string;
      isActive: boolean;
    };
  }
}
