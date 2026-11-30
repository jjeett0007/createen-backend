import { Request, Response, NextFunction } from 'express';
import { AnyZodObject, ZodError } from 'zod';
import { HttpStatus } from '@shared/constants/httpStatus';

/**
 * Generic request validator — pass a Zod schema shaped as
 * { body?, params?, query? }. Assigns parsed values back onto req
 * so defaults, coercions, and stripped unknown fields take effect.
 */
export function validate(schema: AnyZodObject) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = schema.parse({
        body: req.body,
        params: req.params,
        query: req.query,
      });

      if (parsed.body !== undefined) req.body = parsed.body;
      if (parsed.params !== undefined) req.params = parsed.params;
      if (parsed.query !== undefined) req.query = parsed.query;

      next();
    } catch (err) {
      if (err instanceof ZodError) {
        res.status(HttpStatus.UNPROCESSABLE_ENTITY).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Request validation failed',
            issues: err.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
          },
        });
        return;
      }
      next(err);
    }
  };
}
