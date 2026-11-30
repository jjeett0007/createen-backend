import path from 'path';
import os from 'os';
import fs from 'fs';
import { User } from '@domain/entities/User.entity';
import { Program } from '@domain/entities/Program.entity';
import { Purchase } from '@domain/entities/Purchase.entity';
import { IPaymentGateway, ParsedPaymentWebhookEvent } from '@application/interfaces/IPaymentGateway';
import { HandleStripeWebhookUseCase } from '@application/use-cases/payment/HandleStripeWebhook.usecase';
import { InMemoryWebhookEventRepository } from '@infrastructure/database/in-memory/InMemoryWebhookEventRepository';
import { InMemoryPurchaseRepository } from '@infrastructure/database/in-memory/InMemoryPurchaseRepository';
import { InMemoryEnrollmentRepository } from '@infrastructure/database/in-memory/InMemoryEnrollmentRepository';
import { InMemoryUserRepository } from '@infrastructure/database/in-memory/InMemoryUserRepository';
import { InMemoryProgramRepository } from '@infrastructure/database/in-memory/InMemoryProgramRepository';
import { InMemoryMediaAssetRepository } from '@infrastructure/database/in-memory/InMemoryMediaAssetRepository';
import { InMemoryEmailOutboxRepository } from '@infrastructure/database/in-memory/InMemoryEmailOutboxRepository';
import { PdfkitService } from '@infrastructure/pdf/PdfkitService';
import { LocalStorageService } from '@infrastructure/storage/LocalStorageService';
import { EmailTemplateRenderer } from '@infrastructure/email/EmailTemplateRenderer';
import { OutboxEmailService } from '@infrastructure/email/OutboxEmailService';

class FakePaymentGateway implements IPaymentGateway {
  readonly provider = 'stripe';
  public nextEvent!: ParsedPaymentWebhookEvent;

  async createCheckoutSession() {
    return { provider: 'stripe', sessionId: 'cs_test', checkoutUrl: 'https://checkout.stripe.com/test' };
  }

  verifyAndParseWebhook(): ParsedPaymentWebhookEvent {
    return this.nextEvent;
  }

  async refundPayment() {
    return { refundId: 're_test' };
  }
}

describe('HandleStripeWebhookUseCase', () => {
  const tmpDir = path.join(os.tmpdir(), `createen-webhook-test-${Date.now()}`);

  afterAll(async () => {
    await fs.promises.rm(tmpDir, { recursive: true, force: true });
  });

  it('grants enrollment, generates PDF receipt, queues email with attachment, and handles duplicate + refund webhooks', async () => {
    const gateway = new FakePaymentGateway();
    const webhookRepo = new InMemoryWebhookEventRepository();
    const purchaseRepo = new InMemoryPurchaseRepository();
    const enrollmentRepo = new InMemoryEnrollmentRepository();
    const userRepo = new InMemoryUserRepository();
    const programRepo = new InMemoryProgramRepository();
    const mediaRepo = new InMemoryMediaAssetRepository();
    const outboxRepo = new InMemoryEmailOutboxRepository();

    const storage = new LocalStorageService(tmpDir, 'secret', 'http://localhost:4000');
    const pdfService = new PdfkitService();
    const emailService = new OutboxEmailService(
      outboxRepo,
      new EmailTemplateRenderer(),
      { name: 'Createen Billing', address: 'billing@createen.local' },
    );

    const user = User.create({
      id: 'u1',
      name: 'Ada Learner',
      email: 'ada@example.com',
      passwordHash: 'hash',
      role: 'member',
      tenantId: 'createen',
    });
    await userRepo.create(user);

    const program = Program.create({
      id: 'p1',
      tenantId: 'createen',
      title: 'Flagship Mastery',
      slug: 'flagship-mastery',
      description: 'Core program',
      priceCents: 9900,
      currency: 'USD',
      isPublished: true,
    });
    await programRepo.create(program);

    const purchase = Purchase.create({
      id: 'pur-1',
      userId: user.id,
      programId: program.id,
      tenantId: 'createen',
      provider: 'stripe',
      amountCents: 9900,
      currency: 'USD',
      providerSessionId: 'cs_123',
    });
    await purchaseRepo.create(purchase);

    const useCase = new HandleStripeWebhookUseCase(
      gateway,
      webhookRepo,
      purchaseRepo,
      enrollmentRepo,
      userRepo,
      programRepo,
      mediaRepo,
      pdfService,
      storage,
      emailService,
    );

    gateway.nextEvent = {
      eventId: 'evt_paid_1',
      rawType: 'checkout.session.completed',
      type: 'checkout.completed',
      sessionId: 'cs_123',
      paymentIntentId: 'pi_123',
      purchaseId: 'pur-1',
      payload: {},
    };

    const res1 = await useCase.execute(Buffer.from('{}'), 'sig');
    expect(res1).toEqual({ received: true, duplicate: false });

    const enrollment = await enrollmentRepo.findByUserAndProgram('u1', 'p1');
    expect(enrollment?.hasAccess()).toBe(true);

    const updatedPurchase = await purchaseRepo.findById('pur-1');
    expect(updatedPurchase?.status).toBe('paid');
    expect(updatedPurchase?.receiptAssetId).not.toBeNull();

    const pendingEmails = await outboxRepo.findPendingBatch(10);
    expect(pendingEmails).toHaveLength(1);
    expect(pendingEmails[0].attachments).toHaveLength(1);
    expect(pendingEmails[0].attachments[0].contentType).toBe('application/pdf');

    // Duplicate event is ignored idempotently
    const resDup = await useCase.execute(Buffer.from('{}'), 'sig');
    expect(resDup).toEqual({ received: true, duplicate: true });

    // Refund revokes access
    gateway.nextEvent = {
      eventId: 'evt_refund_1',
      rawType: 'charge.refunded',
      type: 'payment.refunded',
      paymentIntentId: 'pi_123',
      payload: {},
    };
    await useCase.execute(Buffer.from('{}'), 'sig');
    const revokedEnrollment = await enrollmentRepo.findByUserAndProgram('u1', 'p1');
    expect(revokedEnrollment?.hasAccess()).toBe(false);
    expect(revokedEnrollment?.status).toBe('revoked');
  });
});
