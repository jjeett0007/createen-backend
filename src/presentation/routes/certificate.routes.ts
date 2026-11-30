import { Router } from 'express';
import { certificateController, authMiddleware } from '@container/di-container';
import { validate } from '@presentation/middlewares/validate.middleware';
import { asyncHandler } from '@shared/utils/asyncHandler';
import {
  certificateIdParamSchema,
  verifyCertificateSchema,
} from '@presentation/validators/certificateAnalytics.validator';

const router = Router();

router.get(
  '/verify/:code',
  validate(verifyCertificateSchema),
  asyncHandler(certificateController.verify),
);

router.get('/', authMiddleware, asyncHandler(certificateController.listMine));
router.get(
  '/:id/download',
  authMiddleware,
  validate(certificateIdParamSchema),
  asyncHandler(certificateController.download),
);

export default router;
