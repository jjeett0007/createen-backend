import { z } from 'zod';

export const publicProgramSlugSchema = z.object({
  params: z.object({
    slug: z.string().trim().min(1),
  }),
});

export const contactFormSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(120),
    email: z.string().trim().email(),
    subject: z.string().trim().min(2).max(200),
    message: z.string().trim().min(5).max(5000),
  }),
});

export const newsletterSchema = z.object({
  body: z.object({
    name: z.string().trim().min(1).max(120).optional(),
    email: z.string().trim().email(),
  }),
});
