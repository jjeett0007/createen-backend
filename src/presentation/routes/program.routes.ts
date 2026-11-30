import { Router } from 'express';
import {
  courseController,
  learningController,
  authMiddleware,
} from '@container/di-container';
import { validate } from '@presentation/middlewares/validate.middleware';
import { asyncHandler } from '@shared/utils/asyncHandler';
import { idParamSchema } from '@presentation/validators/course.validator';
import { programIdParamSchema } from '@presentation/validators/learning.validator';

const router = Router();

router.use(authMiddleware);

router.get('/', asyncHandler(courseController.listLearnerPrograms));
router.get('/:id', validate(idParamSchema), asyncHandler(courseController.getLearnerProgramDetail));
router.get(
  '/:id/progress',
  validate(programIdParamSchema),
  asyncHandler(learningController.getProgramProgress),
);

export default router;
