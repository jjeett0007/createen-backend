import { Router } from 'express';
import { userController, authMiddleware } from '@container/di-container';
import { validate } from '@presentation/middlewares/validate.middleware';
import { asyncHandler } from '@shared/utils/asyncHandler';
import {
  updateProfileSchema,
  changePasswordSchema,
} from '@presentation/validators/user.validator';

const router = Router();

router.use(authMiddleware);

router.get('/me', asyncHandler(userController.getMe));
router.patch('/me', validate(updateProfileSchema), asyncHandler(userController.updateMe));
router.patch(
  '/me/password',
  validate(changePasswordSchema),
  asyncHandler(userController.changeMyPassword),
);

export default router;
