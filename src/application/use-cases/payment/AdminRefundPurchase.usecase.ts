import { Purchase } from '@domain/entities/Purchase.entity';
import { IPurchaseRepository } from '@domain/repositories/IPurchaseRepository';
import { IEnrollmentRepository } from '@domain/repositories/IEnrollmentRepository';
import { IPaymentGateway } from '@application/interfaces/IPaymentGateway';
import { NotFoundError, ValidationError } from '@domain/errors/DomainError';

export class AdminRefundPurchaseUseCase {
  constructor(
    private readonly purchaseRepository: IPurchaseRepository,
    private readonly enrollmentRepository: IEnrollmentRepository,
    private readonly paymentGateway: IPaymentGateway,
  ) {}

  async execute(purchaseId: string, reason?: string): Promise<Purchase> {
    const purchase = await this.purchaseRepository.findById(purchaseId);
    if (!purchase) throw new NotFoundError('Purchase', purchaseId);

    if (purchase.status !== 'paid') {
      throw new ValidationError('Only paid purchases can be refunded');
    }
    if (!purchase.providerPaymentIntentId) {
      throw new ValidationError('Purchase has no payment intent ID for provider refund');
    }

    await this.paymentGateway.refundPayment(purchase.providerPaymentIntentId, reason);
    purchase.markRefunded();
    const updated = await this.purchaseRepository.update(purchase);

    const enrollment = await this.enrollmentRepository.findByUserAndProgram(
      purchase.userId,
      purchase.programId,
    );
    if (enrollment) {
      enrollment.revoke();
      await this.enrollmentRepository.update(enrollment);
    }

    return updated;
  }
}
