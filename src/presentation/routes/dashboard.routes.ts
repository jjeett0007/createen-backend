import { Router } from 'express';
import { learningController, authMiddleware } from '@container/di-container';
import { asyncHandler } from '@shared/utils/asyncHandler';

const router = Router();

router.use(authMiddleware);

router.get('/', asyncHandler(learningController.getDashboard));

export default router;
