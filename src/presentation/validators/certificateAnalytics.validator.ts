import { z } from 'zod';

export const certificateIdParamSchema = z.object({
  params: z.object({
    id: z.string().min(1),
  }),
});

export const verifyCertificateSchema = z.object({
  params: z.object({
    code: z.string().trim().min(4),
  }),
});

export const issueCertificateAdminSchema = z.object({
  body: z.object({
    userId: z.string().min(1),
    programId: z.string().min(1),
    bypassCompletionCheck: z.boolean().optional(),
  }),
});

export const trackAnalyticsSchema = z.object({
  body: z.object({
    eventType: z.string().trim().min(1).max(100),
    entityType: z.string().trim().max(100).optional(),
    entityId: z.string().trim().max(100).optional(),
    path: z.string().trim().max(500).optional(),
    metadataJson: z.record(z.unknown()).optional(),
  }),
});
