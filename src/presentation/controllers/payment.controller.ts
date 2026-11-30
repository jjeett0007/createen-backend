import { Request, Response } from 'express';
import { HttpStatus } from '@shared/constants/httpStatus';
import { PurchaseStatus } from '@domain/entities/Purchase.entity';
import { EnrollmentStatus } from '@domain/entities/Enrollment.entity';
import { UnauthorizedError, ValidationError } from '@domain/errors/DomainError';
import { IUserRepository } from '@domain/repositories/IUserRepository';
import { IEnrollmentRepository } from '@domain/repositories/IEnrollmentRepository';
import { CreateCheckoutSessionUseCase } from '@application/use-cases/payment/CreateCheckoutSession.usecase';
import { HandleStripeWebhookUseCase } from '@application/use-cases/payment/HandleStripeWebhook.usecase';
import { GetUserPurchasesUseCase } from '@application/use-cases/payment/GetUserPurchases.usecase';
import { AdminListPurchasesUseCase } from '@application/use-cases/payment/AdminListPurchases.usecase';
import { AdminRefundPurchaseUseCase } from '@application/use-cases/payment/AdminRefundPurchase.usecase';
import { AdminManageEnrollmentUseCase } from '@application/use-cases/payment/AdminManageEnrollment.usecase';

export class PaymentController {
  constructor(
    private readonly createCheckoutUseCase: CreateCheckoutSessionUseCase,
    private readonly handleWebhookUseCase: HandleStripeWebhookUseCase,
    private readonly getUserPurchasesUseCase: GetUserPurchasesUseCase,
    private readonly adminListPurchasesUseCase: AdminListPurchasesUseCase,
    private readonly adminRefundUseCase: AdminRefundPurchaseUseCase,
    private readonly adminManageEnrollmentUseCase: AdminManageEnrollmentUseCase,
    private readonly userRepository: IUserRepository,
    private readonly enrollmentRepository: IEnrollmentRepository,
  ) {}

  createCheckout = async (req: Request, res: Response): Promise<void> => {
    if (!req.auth) throw new UnauthorizedError();
    const user = await this.userRepository.findById(req.auth.userId);
    if (!user) throw new UnauthorizedError();

    const result = await this.createCheckoutUseCase.execute({
      userId: req.auth.userId,
      userEmail: user.email,
      tenantId: req.auth.tenantId,
      programId: req.body.programId,
      currency: req.body.currency,
      successUrl: req.body.successUrl,
      cancelUrl: req.body.cancelUrl,
    });

    res.status(HttpStatus.CREATED).json({
      data: {
        purchase: result.purchase.toJSON(),
        checkout: result.checkout,
      },
    });
  };

  getHistory = async (req: Request, res: Response): Promise<void> => {
    if (!req.auth) throw new UnauthorizedError();
    const purchases = await this.getUserPurchasesUseCase.execute(req.auth.userId);
    res.status(HttpStatus.OK).json({ data: purchases.map((p) => p.toJSON()) });
  };

  stripeWebhook = async (req: Request, res: Response): Promise<void> => {
    const signature = req.headers['stripe-signature'];
    if (typeof signature !== 'string' || !signature) {
      throw new ValidationError('Missing stripe-signature header');
    }

    const rawBody =
      req.rawBody ?? (Buffer.isBuffer(req.body) ? req.body : Buffer.from(JSON.stringify(req.body)));

    const result = await this.handleWebhookUseCase.execute(rawBody, signature);
    res.status(HttpStatus.OK).json({ data: result });
  };

  // ---- Admin ----

  adminListPurchases = async (req: Request, res: Response): Promise<void> => {
    const status = req.query.status as PurchaseStatus | undefined;
    const purchases = await this.adminListPurchasesUseCase.execute({
      tenantId: req.auth?.tenantId,
      status,
    });
    res.status(HttpStatus.OK).json({ data: purchases.map((p) => p.toJSON()) });
  };

  adminRefund = async (req: Request, res: Response): Promise<void> => {
    const purchase = await this.adminRefundUseCase.execute(req.params.id, req.body?.reason);
    res.status(HttpStatus.OK).json({ data: purchase.toJSON() });
  };

  adminListEnrollments = async (req: Request, res: Response): Promise<void> => {
    const programId = req.query.programId as string | undefined;
    const status = req.query.status as EnrollmentStatus | undefined;
    const enrollments = await this.enrollmentRepository.findAll({ programId, status });
    res.status(HttpStatus.OK).json({ data: enrollments.map((e) => e.toJSON()) });
  };

  adminManageEnrollment = async (req: Request, res: Response): Promise<void> => {
    const enrollment = await this.adminManageEnrollmentUseCase.execute(req.body);
    res.status(HttpStatus.OK).json({ data: enrollment.toJSON() });
  };
}
