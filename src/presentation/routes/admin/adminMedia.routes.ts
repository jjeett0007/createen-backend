import { Router } from 'express';
import { mediaController, authMiddleware } from '@container/di-container';
import { requireRole } from '@presentation/middlewares/auth.middleware';
import { validate } from '@presentation/middlewares/validate.middleware';
import { asyncHandler } from '@shared/utils/asyncHandler';
import {
  requestUploadSignatureSchema,
  mediaIdParamSchema,
} from '@presentation/validators/media.validator';

const router = Router();

router.use(authMiddleware, requireRole('admin'));

router.post(
  '/upload-signature',
  validate(requestUploadSignatureSchema),
  asyncHandler(mediaController.createUploadSignature),
);
router.post(
  '/:id/confirm',
  validate(mediaIdParamSchema),
  asyncHandler(mediaController.confirmUpload),
);
router.get('/', asyncHandler(mediaController.list));
router.post('/cleanup-orphans', asyncHandler(mediaController.cleanup));
router.delete('/:id', validate(mediaIdParamSchema), asyncHandler(mediaController.remove));

export default router;
