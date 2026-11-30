import { z } from 'zod';

export const createCheckoutSchema = z.object({
  body: z.object({
    programId: z.string().min(1),
    currency: z.string().trim().length(3).optional(),
    successUrl: z.string().url(),
    cancelUrl: z.string().url(),
  }),
});

export const purchaseIdParamSchema = z.object({
  params: z.object({
    id: z.string().min(1),
  }),
});

export const adminRefundSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: z.object({
    reason: z.string().trim().max(200).optional(),
  }),
});

export const adminManageEnrollmentSchema = z.object({
  body: z.object({
    userId: z.string().min(1),
    programId: z.string().min(1),
    status: z.enum(['active', 'revoked', 'completed']),
  }),
});
