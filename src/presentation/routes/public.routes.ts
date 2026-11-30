import { Router } from 'express';
import { publicController } from '@container/di-container';
import { validate } from '@presentation/middlewares/validate.middleware';
import { asyncHandler } from '@shared/utils/asyncHandler';
import {
  publicProgramSlugSchema,
  contactFormSchema,
  newsletterSchema,
} from '@presentation/validators/public.validator';

const router = Router();

router.get('/programs', asyncHandler(publicController.listPrograms));
router.get(
  '/programs/:slug',
  validate(publicProgramSlugSchema),
  asyncHandler(publicController.getProgramBySlug),
);
router.post('/contact', validate(contactFormSchema), asyncHandler(publicController.submitContact));
router.post(
  '/newsletter',
  validate(newsletterSchema),
  asyncHandler(publicController.subscribeNewsletter),
);

export default router;
