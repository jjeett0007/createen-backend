import { z } from 'zod';

export const requestUploadSignatureSchema = z.object({
  body: z.object({
    purpose: z.enum(['lesson_video', 'lesson_resource', 'program_thumbnail']),
    fileName: z.string().trim().min(1).max(255),
    mimeType: z.string().trim().min(3).max(120),
    sizeBytes: z.number().int().positive(),
  }),
});

export const mediaIdParamSchema = z.object({
  params: z.object({
    id: z.string().min(1),
  }),
});
