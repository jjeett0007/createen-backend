import { Request, Response } from 'express';
import { HttpStatus } from '@shared/constants/httpStatus';

export function notFoundMiddleware(req: Request, res: Response): void {
  res.status(HttpStatus.NOT_FOUND).json({
    error: { code: 'ROUTE_NOT_FOUND', message: `No route for ${req.method} ${req.originalUrl}` },
  });
}
