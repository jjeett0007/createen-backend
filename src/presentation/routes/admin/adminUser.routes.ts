import { Router } from 'express';
import { userController, authMiddleware } from '@container/di-container';
import { requireRole } from '@presentation/middlewares/auth.middleware';
import { validate } from '@presentation/middlewares/validate.middleware';
import { asyncHandler } from '@shared/utils/asyncHandler';
import {
  createUserSchema,
  updateUserSchema,
  getUserByIdSchema,
  toggleUserStatusSchema,
} from '@presentation/validators/user.validator';

const router = Router();

router.use(authMiddleware, requireRole('admin'));

router.post('/', validate(createUserSchema), asyncHandler(userController.create));
router.get('/', asyncHandler(userController.getAll));
router.get('/:id', validate(getUserByIdSchema), asyncHandler(userController.getById));
router.patch('/:id', validate(updateUserSchema), asyncHandler(userController.update));
router.patch(
  '/:id/status',
  validate(toggleUserStatusSchema),
  asyncHandler(userController.toggleStatus),
);
router.delete('/:id', validate(getUserByIdSchema), asyncHandler(userController.remove));

export default router;
