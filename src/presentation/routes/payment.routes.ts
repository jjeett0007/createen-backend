import { Router } from 'express';
import { paymentController, authMiddleware } from '@container/di-container';
import { validate } from '@presentation/middlewares/validate.middleware';
import { asyncHandler } from '@shared/utils/asyncHandler';
import { createCheckoutSchema } from '@presentation/validators/payment.validator';

const router = Router();

router.use(authMiddleware);

router.post(
  '/checkout',
  validate(createCheckoutSchema),
  asyncHandler(paymentController.createCheckout),
);
router.get('/history', asyncHandler(paymentController.getHistory));

export default router;
