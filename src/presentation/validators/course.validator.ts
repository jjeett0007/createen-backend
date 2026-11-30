import { z } from 'zod';

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const idParamSchema = z.object({
  params: z.object({
    id: z.string().min(1),
  }),
});

export const createProgramSchema = z.object({
  body: z.object({
    title: z.string().trim().min(2).max(200),
    slug: z.string().trim().regex(slugRegex, 'Slug must be lowercase kebab-case'),
    subtitle: z.string().trim().max(300).nullable().optional(),
    description: z.string().trim().min(5),
    thumbnailAssetId: z.string().min(1).nullable().optional(),
    priceCents: z.number().int().nonnegative(),
    currency: z.string().trim().length(3).default('USD'),
    isPublished: z.boolean().optional(),
    isFlagship: z.boolean().optional(),
  }),
});

export const updateProgramSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: z.object({
    title: z.string().trim().min(2).max(200).optional(),
    slug: z.string().trim().regex(slugRegex, 'Slug must be lowercase kebab-case').optional(),
    subtitle: z.string().trim().max(300).nullable().optional(),
    description: z.string().trim().min(5).optional(),
    thumbnailAssetId: z.string().min(1).nullable().optional(),
    priceCents: z.number().int().nonnegative().optional(),
    currency: z.string().trim().length(3).optional(),
    isPublished: z.boolean().optional(),
    isFlagship: z.boolean().optional(),
  }),
});

export const createModuleSchema = z.object({
  params: z.object({ programId: z.string().min(1) }),
  body: z.object({
    title: z.string().trim().min(2).max(200),
    description: z.string().trim().max(1000).nullable().optional(),
    sortOrder: z.number().int().nonnegative().default(0),
  }),
});

export const updateModuleSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: z.object({
    title: z.string().trim().min(2).max(200).optional(),
    description: z.string().trim().max(1000).nullable().optional(),
    sortOrder: z.number().int().nonnegative().optional(),
  }),
});

export const createLessonSchema = z.object({
  params: z.object({ moduleId: z.string().min(1) }),
  body: z.object({
    title: z.string().trim().min(2).max(200),
    slug: z.string().trim().regex(slugRegex, 'Slug must be lowercase kebab-case'),
    description: z.string().trim().max(2000).nullable().optional(),
    contentText: z.string().nullable().optional(),
    videoAssetId: z.string().min(1).nullable().optional(),
    durationSeconds: z.number().int().nonnegative().nullable().optional(),
    sortOrder: z.number().int().nonnegative().default(0),
    isFreePreview: z.boolean().optional(),
    isPublished: z.boolean().optional(),
  }),
});

export const updateLessonSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: z.object({
    title: z.string().trim().min(2).max(200).optional(),
    slug: z.string().trim().regex(slugRegex, 'Slug must be lowercase kebab-case').optional(),
    description: z.string().trim().max(2000).nullable().optional(),
    contentText: z.string().nullable().optional(),
    videoAssetId: z.string().min(1).nullable().optional(),
    durationSeconds: z.number().int().nonnegative().nullable().optional(),
    sortOrder: z.number().int().nonnegative().optional(),
    isFreePreview: z.boolean().optional(),
    isPublished: z.boolean().optional(),
  }),
});

export const attachLessonResourceSchema = z.object({
  params: z.object({ lessonId: z.string().min(1) }),
  body: z.object({
    mediaAssetId: z.string().min(1),
    title: z.string().trim().min(1).max(200),
    sortOrder: z.number().int().nonnegative().optional(),
  }),
});

export const resourceIdParamSchema = z.object({
  params: z.object({
    resourceId: z.string().min(1),
  }),
});
