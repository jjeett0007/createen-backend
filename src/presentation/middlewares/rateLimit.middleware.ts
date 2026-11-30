import { Request, Response, NextFunction, RequestHandler } from 'express';
import { ICacheService } from '@application/interfaces/ICacheService';
import { HttpStatus } from '@shared/constants/httpStatus';

export interface RateLimitOptions {
  cacheService: ICacheService;
  windowSeconds: number;
  maxRequests: number;
  keyPrefix: string;
}

/**
 * Distributed rate limiter backed by ICacheService (Redis in prod, InMemory in dev/tests).
 */
export function createRateLimitMiddleware(options: RateLimitOptions): RequestHandler {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const identifier = req.auth?.userId ?? req.ip ?? 'unknown';
      const key = `ratelimit:${options.keyPrefix}:${identifier}`;
      const count = await options.cacheService.incr(key, options.windowSeconds);

      if (count > options.maxRequests) {
        res.setHeader('Retry-After', String(options.windowSeconds));
        res.status(HttpStatus.TOO_MANY_REQUESTS).json({
          error: {
            code: 'TOO_MANY_REQUESTS',
            message: 'Too many requests, please try again later',
          },
        });
        return;
      }

      next();
    } catch (err) {
      next(err);
    }
  };
}
