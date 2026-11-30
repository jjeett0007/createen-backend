import { UserRole } from '@domain/entities/User.entity';

/**
 * Augments Express's Request type with auth/tenant context and rawBody
 * (needed for webhook signature verification).
 */
declare global {
  namespace Express {
    interface Request {
      auth?: {
        userId: string;
        tenantId: string;
        role: UserRole;
        sessionId?: string;
      };
      rawBody?: Buffer;
    }
  }
}

export {};
