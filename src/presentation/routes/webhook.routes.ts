import { Router } from 'express';
import { paymentController } from '@container/di-container';
import { asyncHandler } from '@shared/utils/asyncHandler';

const router = Router();

router.post('/stripe', asyncHandler(paymentController.stripeWebhook));

export default router;
