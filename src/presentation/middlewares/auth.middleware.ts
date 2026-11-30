import { Request, Response, NextFunction, RequestHandler } from 'express';
import { UserRole } from '@domain/entities/User.entity';
import { ForbiddenError, UnauthorizedError } from '@domain/errors/DomainError';
import { ITokenService } from '@application/interfaces/ITokenService';
import { ISessionService } from '@application/interfaces/ISessionService';

/**
 * Factory for JWT + active-session authentication middleware.
 * Verifies bearer token signature and checks Redis/memory session state (§17).
 */
export function createAuthMiddleware(
  tokenService: ITokenService,
  sessionService: ISessionService,
): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      next(new UnauthorizedError('Missing or malformed Authorization header'));
      return;
    }

    const token = header.slice('Bearer '.length).trim();
    if (!token) {
      next(new UnauthorizedError('Empty bearer token'));
      return;
    }

    let payload;
    try {
      payload = tokenService.verifyAccessToken(token);
    } catch (err) {
      next(err);
      return;
    }

    sessionService
      .isSessionActive(payload.sub, payload.sessionId)
      .then((active) => {
        if (!active) {
          next(new UnauthorizedError('Session has expired or been revoked'));
          return;
        }
        req.auth = {
          userId: payload.sub,
          tenantId: payload.tenantId,
          role: payload.role,
          sessionId: payload.sessionId,
        };
        next();
      })
      .catch(next);
  };
}

/**
 * Optional auth middleware for public endpoints that personalize responses
 * when a valid token is supplied without rejecting anonymous visitors.
 */
export function createOptionalAuthMiddleware(
  tokenService: ITokenService,
  sessionService: ISessionService,
): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      next();
      return;
    }
    const token = header.slice('Bearer '.length).trim();
    if (!token) {
      next();
      return;
    }

    try {
      const payload = tokenService.verifyAccessToken(token);
      sessionService
        .isSessionActive(payload.sub, payload.sessionId)
        .then((active) => {
          if (active) {
            req.auth = {
              userId: payload.sub,
              tenantId: payload.tenantId,
              role: payload.role,
              sessionId: payload.sessionId,
            };
          }
          next();
        })
        .catch(() => next());
    } catch {
      next();
    }
  };
}

export function requireRole(...roles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.auth) {
      throw new UnauthorizedError('Authentication required');
    }
    if (!roles.includes(req.auth.role)) {
      throw new ForbiddenError('Insufficient permissions');
    }
    next();
  };
}
