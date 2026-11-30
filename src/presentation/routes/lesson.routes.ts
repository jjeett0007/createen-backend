import { Router } from 'express';
import {
  courseController,
  learningController,
  authMiddleware,
} from '@container/di-container';
import { validate } from '@presentation/middlewares/validate.middleware';
import { asyncHandler } from '@shared/utils/asyncHandler';
import { idParamSchema } from '@presentation/validators/course.validator';
import { updateLessonProgressSchema } from '@presentation/validators/learning.validator';

const router = Router();

router.use(authMiddleware);

router.get('/:id/playback', validate(idParamSchema), asyncHandler(courseController.getLessonPlayback));
router.patch(
  '/:id/progress',
  validate(updateLessonProgressSchema),
  asyncHandler(learningController.updateLessonProgress),
);

export default router;
