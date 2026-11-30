import { Request, Response, NextFunction } from 'express';
import { DomainError } from '@domain/errors/DomainError';
import { HttpStatus } from '@shared/constants/httpStatus';
import { logger } from '@shared/utils/logger';
import { env } from '@infrastructure/config/env';

const DOMAIN_ERROR_STATUS: Record<string, number> = {
  NOT_FOUND: HttpStatus.NOT_FOUND,
  CONFLICT: HttpStatus.CONFLICT,
  VALIDATION_ERROR: HttpStatus.UNPROCESSABLE_ENTITY,
  UNAUTHORIZED: HttpStatus.UNAUTHORIZED,
  FORBIDDEN: HttpStatus.FORBIDDEN,
};

/**
 * Central error handler — the only place that translates domain/
 * unexpected errors into HTTP responses. Must be registered last.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorMiddleware(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof DomainError) {
    const status = DOMAIN_ERROR_STATUS[err.code] ?? HttpStatus.BAD_REQUEST;
    res.status(status).json({ error: { code: err.code, message: err.message } });
    return;
  }

  const error = err instanceof Error ? err : new Error('Unknown error');
  logger.error(error.message, { stack: error.stack });

  res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: env.isProduction ? 'Something went wrong' : error.message,
    },
  });
}
