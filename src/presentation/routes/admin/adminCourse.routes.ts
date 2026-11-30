import { Router } from 'express';
import { courseController, authMiddleware } from '@container/di-container';
import { requireRole } from '@presentation/middlewares/auth.middleware';
import { validate } from '@presentation/middlewares/validate.middleware';
import { asyncHandler } from '@shared/utils/asyncHandler';
import {
  idParamSchema,
  createProgramSchema,
  updateProgramSchema,
  createModuleSchema,
  updateModuleSchema,
  createLessonSchema,
  updateLessonSchema,
  attachLessonResourceSchema,
  resourceIdParamSchema,
} from '@presentation/validators/course.validator';

const router = Router();

router.use(authMiddleware, requireRole('admin'));

// Programs
router.get('/programs', asyncHandler(courseController.adminListPrograms));
router.post('/programs', validate(createProgramSchema), asyncHandler(courseController.createProgram));
router.get('/programs/:id', validate(idParamSchema), asyncHandler(courseController.adminGetProgramDetail));
router.patch('/programs/:id', validate(updateProgramSchema), asyncHandler(courseController.updateProgram));
router.delete('/programs/:id', validate(idParamSchema), asyncHandler(courseController.deleteProgram));

// Modules
router.post(
  '/programs/:programId/modules',
  validate(createModuleSchema),
  asyncHandler(courseController.createModule),
);
router.patch('/modules/:id', validate(updateModuleSchema), asyncHandler(courseController.updateModule));
router.delete('/modules/:id', validate(idParamSchema), asyncHandler(courseController.deleteModule));

// Lessons & Resources
router.post(
  '/modules/:moduleId/lessons',
  validate(createLessonSchema),
  asyncHandler(courseController.createLesson),
);
router.patch('/lessons/:id', validate(updateLessonSchema), asyncHandler(courseController.updateLesson));
router.delete('/lessons/:id', validate(idParamSchema), asyncHandler(courseController.deleteLesson));
router.post(
  '/lessons/:lessonId/resources',
  validate(attachLessonResourceSchema),
  asyncHandler(courseController.attachResource),
);
router.delete(
  '/resources/:resourceId',
  validate(resourceIdParamSchema),
  asyncHandler(courseController.deleteResource),
);

export default router;
