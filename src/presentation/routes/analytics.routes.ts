import { Router } from 'express';
import { analyticsController, optionalAuthMiddleware } from '@container/di-container';
import { validate } from '@presentation/middlewares/validate.middleware';
import { asyncHandler } from '@shared/utils/asyncHandler';
import { trackAnalyticsSchema } from '@presentation/validators/certificateAnalytics.validator';

const router = Router();

router.post(
  '/events',
  optionalAuthMiddleware,
  validate(trackAnalyticsSchema),
  asyncHandler(analyticsController.trackEvent),
);

export default router;
