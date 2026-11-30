import { Router } from 'express';
import {
  paymentController,
  certificateController,
  analyticsController,
  publicController,
  emailOutboxRepository,
  authMiddleware,
} from '@container/di-container';
import { requireRole } from '@presentation/middlewares/auth.middleware';
import { validate } from '@presentation/middlewares/validate.middleware';
import { asyncHandler } from '@shared/utils/asyncHandler';
import {
  adminRefundSchema,
  adminManageEnrollmentSchema,
} from '@presentation/validators/payment.validator';
import { issueCertificateAdminSchema } from '@presentation/validators/certificateAnalytics.validator';
import { HttpStatus } from '@shared/constants/httpStatus';

const router = Router();

router.use(authMiddleware, requireRole('admin'));

// Purchases & Refunds
router.get('/purchases', asyncHandler(paymentController.adminListPurchases));
router.post(
  '/purchases/:id/refund',
  validate(adminRefundSchema),
  asyncHandler(paymentController.adminRefund),
);

// Enrollments / Content Access
router.get('/enrollments', asyncHandler(paymentController.adminListEnrollments));
router.post(
  '/enrollments',
  validate(adminManageEnrollmentSchema),
  asyncHandler(paymentController.adminManageEnrollment),
);

// Certificates
router.get('/certificates', asyncHandler(certificateController.adminList));
router.post(
  '/certificates/issue',
  validate(issueCertificateAdminSchema),
  asyncHandler(certificateController.adminIssue),
);

// Analytics & Contact Leads
router.get('/analytics/overview', asyncHandler(analyticsController.adminOverview));
router.get('/leads', asyncHandler(publicController.adminListLeads));

// Email Outbox Queue Visibility
router.get(
  '/email-outbox/pending-count',
  asyncHandler(async (_req, res) => {
    const pendingCount = await emailOutboxRepository.countPending();
    res.status(HttpStatus.OK).json({ data: { pendingCount } });
  }),
);

export default router;
