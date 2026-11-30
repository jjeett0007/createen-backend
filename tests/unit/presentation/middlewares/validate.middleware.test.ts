import { Request, Response } from 'express';
import { z } from 'zod';
import { validate } from '@presentation/middlewares/validate.middleware';

describe('validate middleware', () => {
  const schema = z.object({
    body: z.object({
      name: z.string().trim().min(2),
      role: z.enum(['admin', 'member']).default('member'),
    }),
  });

  it('applies defaults, trims values, and strips unknown fields onto req.body', () => {
    const middleware = validate(schema);
    const req = {
      body: { name: '  Jet  ', extraField: 'should-be-stripped' },
      params: {},
      query: {},
    } as unknown as Request;
    const res = {} as Response;
    const next = jest.fn();

    middleware(req, res, next);

    expect(next).toHaveBeenCalledWith();
    expect(req.body).toEqual({ name: 'Jet', role: 'member' });
  });

  it('returns 422 when validation fails', () => {
    const middleware = validate(schema);
    const req = { body: { name: 'A' }, params: {}, query: {} } as unknown as Request;
    const json = jest.fn();
    const status = jest.fn().mockReturnValue({ json });
    const res = { status } as unknown as Response;
    const next = jest.fn();

    middleware(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(status).toHaveBeenCalledWith(422);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        error: expect.objectContaining({ code: 'VALIDATION_ERROR' }),
      }),
    );
  });
});
