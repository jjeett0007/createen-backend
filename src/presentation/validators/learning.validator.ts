import { z } from 'zod';

export const updateLessonProgressSchema = z.object({
  params: z.object({
    id: z.string().min(1),
  }),
  body: z.object({
    watchedSeconds: z.number().int().nonnegative().optional(),
    completed: z.boolean().optional(),
  }),
});

export const programIdParamSchema = z.object({
  params: z.object({
    id: z.string().min(1),
  }),
});
