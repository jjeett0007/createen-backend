import { v4 as uuidv4 } from 'uuid';
import { Purchase } from '@domain/entities/Purchase.entity';
import { IUserRepository } from '@domain/repositories/IUserRepository';
import { IProgramRepository } from '@domain/repositories/IProgramRepository';
import { IPurchaseRepository } from '@domain/repositories/IPurchaseRepository';
import { IEnrollmentRepository } from '@domain/repositories/IEnrollmentRepository';
import { CheckoutSessionResult, IPaymentGateway } from '@application/interfaces/IPaymentGateway';
import { ConflictError, NotFoundError, ValidationError } from '@domain/errors/DomainError';
import { CreateCheckoutDTO } from '@application/dtos/Payment.dto';

export class CreateCheckoutSessionUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly programRepository: IProgramRepository,
    private readonly purchaseRepository: IPurchaseRepository,
    private readonly enrollmentRepository: IEnrollmentRepository,
    private readonly paymentGateway: IPaymentGateway,
    private readonly supportedCurrencies: string[],
  ) {}

  async execute(
    input: CreateCheckoutDTO,
  ): Promise<{ purchase: Purchase; checkout: CheckoutSessionResult }> {
    const user = await this.userRepository.findById(input.userId);
    if (!user) throw new NotFoundError('User', input.userId);

    const program = await this.programRepository.findById(input.programId);
    if (!program || !program.isPublished) {
      throw new NotFoundError('Program', input.programId);
    }

    const existingEnrollment = await this.enrollmentRepository.findByUserAndProgram(
      user.id,
      program.id,
    );
    if (existingEnrollment && existingEnrollment.hasAccess()) {
      throw new ConflictError('You already have active access to this program');
    }

    const currency = (input.currency ?? program.currency).toUpperCase();
    if (this.supportedCurrencies.length > 0 && !this.supportedCurrencies.includes(currency)) {
      throw new ValidationError(`Unsupported currency "${currency}"`);
    }

    const purchase = Purchase.create({
      id: uuidv4(),
      userId: user.id,
      programId: program.id,
      tenantId: input.tenantId,
      provider: this.paymentGateway.provider,
      amountCents: program.priceCents,
      currency,
    });

    await this.purchaseRepository.create(purchase);

    const checkout = await this.paymentGateway.createCheckoutSession({
      purchaseId: purchase.id,
      userId: user.id,
      userEmail: input.userEmail,
      programId: program.id,
      programTitle: program.title,
      amountCents: program.priceCents,
      currency,
      successUrl: input.successUrl,
      cancelUrl: input.cancelUrl,
    });

    purchase.attachSession(checkout.sessionId);
    const updated = await this.purchaseRepository.update(purchase);

    return { purchase: updated, checkout };
  }
}
