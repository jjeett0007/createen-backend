import { v4 as uuidv4 } from 'uuid';
import { Enrollment } from '@domain/entities/Enrollment.entity';
import { MediaAsset } from '@domain/entities/MediaAsset.entity';
import { Purchase } from '@domain/entities/Purchase.entity';
import { WebhookEvent } from '@domain/entities/WebhookEvent.entity';
import { IPurchaseRepository } from '@domain/repositories/IPurchaseRepository';
import { IEnrollmentRepository } from '@domain/repositories/IEnrollmentRepository';
import { IWebhookEventRepository } from '@domain/repositories/IWebhookEventRepository';
import { IUserRepository } from '@domain/repositories/IUserRepository';
import { IProgramRepository } from '@domain/repositories/IProgramRepository';
import { IMediaAssetRepository } from '@domain/repositories/IMediaAssetRepository';
import { IPaymentGateway } from '@application/interfaces/IPaymentGateway';
import { IPdfService } from '@application/interfaces/IPdfService';
import { IStorageService } from '@application/interfaces/IStorageService';
import { IEmailService } from '@application/interfaces/IEmailService';

function formatAmount(amountCents: number, currency: string): string {
  const major = (amountCents / 100).toFixed(2);
  return `${currency.toUpperCase()} ${major}`;
}

export class HandleStripeWebhookUseCase {
  constructor(
    private readonly paymentGateway: IPaymentGateway,
    private readonly webhookEventRepository: IWebhookEventRepository,
    private readonly purchaseRepository: IPurchaseRepository,
    private readonly enrollmentRepository: IEnrollmentRepository,
    private readonly userRepository: IUserRepository,
    private readonly programRepository: IProgramRepository,
    private readonly mediaRepository: IMediaAssetRepository,
    private readonly pdfService: IPdfService,
    private readonly storageService: IStorageService,
    private readonly emailService: IEmailService,
  ) {}

  async execute(rawBody: Buffer, signature: string): Promise<{ received: true; duplicate: boolean }> {
    const event = this.paymentGateway.verifyAndParseWebhook(rawBody, signature);

    const alreadyProcessed = await this.webhookEventRepository.findByEventId(event.eventId);
    if (alreadyProcessed) {
      return { received: true, duplicate: true };
    }

    if (event.type === 'checkout.completed') {
      await this.handleCheckoutCompleted(event);
    } else if (event.type === 'payment.failed') {
      await this.handlePaymentFailed(event.paymentIntentId, event.failureReason);
    } else if (event.type === 'payment.refunded') {
      await this.handleRevocation(event.paymentIntentId, 'refunded');
    } else if (event.type === 'payment.disputed') {
      await this.handleRevocation(event.paymentIntentId, 'disputed', event.failureReason);
    }

    const recorded = WebhookEvent.create({
      id: uuidv4(),
      provider: this.paymentGateway.provider,
      eventId: event.eventId,
      eventType: event.rawType,
      payloadJson: event.payload,
    });
    await this.webhookEventRepository.create(recorded);

    return { received: true, duplicate: false };
  }

  private async findTargetPurchase(input: {
    purchaseId?: string;
    sessionId?: string;
    paymentIntentId?: string;
  }): Promise<Purchase | null> {
    if (input.purchaseId) {
      const byId = await this.purchaseRepository.findById(input.purchaseId);
      if (byId) return byId;
    }
    if (input.sessionId) {
      const bySession = await this.purchaseRepository.findByProviderSessionId(input.sessionId);
      if (bySession) return bySession;
    }
    if (input.paymentIntentId) {
      return this.purchaseRepository.findByProviderPaymentIntentId(input.paymentIntentId);
    }
    return null;
  }

  private async handleCheckoutCompleted(event: {
    purchaseId?: string;
    sessionId?: string;
    paymentIntentId?: string;
  }): Promise<void> {
    const purchase = await this.findTargetPurchase(event);
    if (!purchase) return;

    purchase.markPaid(event.paymentIntentId ?? null);
    await this.purchaseRepository.update(purchase);

    const existingEnrollment = await this.enrollmentRepository.findByUserAndProgram(
      purchase.userId,
      purchase.programId,
    );
    if (existingEnrollment) {
      existingEnrollment.activate(purchase.id);
      await this.enrollmentRepository.update(existingEnrollment);
    } else {
      const enrollment = Enrollment.create({
        id: uuidv4(),
        userId: purchase.userId,
        programId: purchase.programId,
        purchaseId: purchase.id,
      });
      await this.enrollmentRepository.create(enrollment);
    }

    const [user, program] = await Promise.all([
      this.userRepository.findById(purchase.userId),
      this.programRepository.findById(purchase.programId),
    ]);
    if (!user || !program) return;

    const amountFormatted = formatAmount(purchase.amountCents, purchase.currency);
    const pdfBuffer = await this.pdfService.generateReceiptPdf({
      receiptId: purchase.id,
      customerName: user.name,
      customerEmail: user.email,
      programTitle: program.title,
      amountFormatted,
      currency: purchase.currency,
      paidAt: purchase.paidAt ?? new Date(),
      provider: purchase.provider,
    });

    const assetId = uuidv4();
    const objectKey = `documents/receipts/${purchase.id}.pdf`;
    const stored = await this.storageService.putObject(objectKey, pdfBuffer, 'application/pdf');
    await this.mediaRepository.create(
      MediaAsset.create({
        id: assetId,
        tenantId: purchase.tenantId,
        uploadedById: user.id,
        purpose: 'receipt_pdf',
        driver: this.storageService.driver,
        objectKey,
        publicUrl: stored.publicUrl,
        mimeType: 'application/pdf',
        sizeBytes: pdfBuffer.length,
        status: 'confirmed',
      }),
    );

    purchase.attachReceiptAsset(assetId);
    await this.purchaseRepository.update(purchase);

    await this.emailService
      .sendPurchaseReceiptEmail({
        to: user.email,
        name: user.name,
        programTitle: program.title,
        amountFormatted,
        receiptId: purchase.id,
        attachments: [
          {
            filename: `receipt-${purchase.id}.pdf`,
            contentType: 'application/pdf',
            contentBase64: pdfBuffer.toString('base64'),
          },
        ],
      })
      .catch(() => {});
  }

  private async handlePaymentFailed(paymentIntentId?: string, reason?: string): Promise<void> {
    if (!paymentIntentId) return;
    const purchase = await this.purchaseRepository.findByProviderPaymentIntentId(paymentIntentId);
    if (!purchase) return;
    purchase.markFailed(reason);
    await this.purchaseRepository.update(purchase);
  }

  private async handleRevocation(
    paymentIntentId: string | undefined,
    mode: 'refunded' | 'disputed',
    reason?: string,
  ): Promise<void> {
    if (!paymentIntentId) return;
    const purchase = await this.purchaseRepository.findByProviderPaymentIntentId(paymentIntentId);
    if (!purchase) return;

    if (mode === 'refunded') purchase.markRefunded();
    else purchase.markDisputed(reason);
    await this.purchaseRepository.update(purchase);

    const enrollment = await this.enrollmentRepository.findByUserAndProgram(
      purchase.userId,
      purchase.programId,
    );
    if (enrollment && enrollment.status !== 'revoked') {
      enrollment.revoke();
      await this.enrollmentRepository.update(enrollment);
    }
  }
}
