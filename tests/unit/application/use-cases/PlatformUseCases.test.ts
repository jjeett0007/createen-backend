import os from 'os';
import path from 'path';
import fs from 'fs';
import { User } from '@domain/entities/User.entity';
import { MediaAsset } from '@domain/entities/MediaAsset.entity';
import { Purchase } from '@domain/entities/Purchase.entity';
import { IPaymentGateway, ParsedPaymentWebhookEvent } from '@application/interfaces/IPaymentGateway';
import { InMemoryUserRepository } from '@infrastructure/database/in-memory/InMemoryUserRepository';
import { InMemoryMediaAssetRepository } from '@infrastructure/database/in-memory/InMemoryMediaAssetRepository';
import { InMemoryProgramRepository } from '@infrastructure/database/in-memory/InMemoryProgramRepository';
import { InMemoryModuleRepository } from '@infrastructure/database/in-memory/InMemoryModuleRepository';
import { InMemoryLessonRepository } from '@infrastructure/database/in-memory/InMemoryLessonRepository';
import { InMemoryContactLeadRepository } from '@infrastructure/database/in-memory/InMemoryContactLeadRepository';
import { InMemoryEnrollmentRepository } from '@infrastructure/database/in-memory/InMemoryEnrollmentRepository';
import { InMemoryLessonProgressRepository } from '@infrastructure/database/in-memory/InMemoryLessonProgressRepository';
import { InMemoryPurchaseRepository } from '@infrastructure/database/in-memory/InMemoryPurchaseRepository';
import { InMemoryCertificateRepository } from '@infrastructure/database/in-memory/InMemoryCertificateRepository';
import { InMemoryAnalyticsEventRepository } from '@infrastructure/database/in-memory/InMemoryAnalyticsEventRepository';
import { InMemoryEmailOutboxRepository } from '@infrastructure/database/in-memory/InMemoryEmailOutboxRepository';
import { LocalStorageService } from '@infrastructure/storage/LocalStorageService';
import { LocalMediaService } from '@infrastructure/storage/LocalMediaService';
import { PdfkitService } from '@infrastructure/pdf/PdfkitService';
import { EmailTemplateRenderer } from '@infrastructure/email/EmailTemplateRenderer';
import { OutboxEmailService } from '@infrastructure/email/OutboxEmailService';

import { GetPublicProgramsUseCase } from '@application/use-cases/public/GetPublicPrograms.usecase';
import { GetPublicProgramBySlugUseCase } from '@application/use-cases/public/GetPublicProgramBySlug.usecase';
import { SubmitContactLeadUseCase } from '@application/use-cases/public/SubmitContactLead.usecase';
import { ListContactLeadsUseCase } from '@application/use-cases/public/ListContactLeads.usecase';
import { CreateProgramUseCase } from '@application/use-cases/program/CreateProgram.usecase';
import { UpdateProgramUseCase } from '@application/use-cases/program/UpdateProgram.usecase';
import { DeleteProgramUseCase } from '@application/use-cases/program/DeleteProgram.usecase';
import { ListProgramsUseCase } from '@application/use-cases/program/ListPrograms.usecase';
import { GetProgramCurriculumUseCase } from '@application/use-cases/program/GetProgramCurriculum.usecase';
import { CreateModuleUseCase } from '@application/use-cases/module/CreateModule.usecase';
import { UpdateModuleUseCase } from '@application/use-cases/module/UpdateModule.usecase';
import { DeleteModuleUseCase } from '@application/use-cases/module/DeleteModule.usecase';
import { CreateLessonUseCase } from '@application/use-cases/lesson/CreateLesson.usecase';
import { UpdateLessonUseCase } from '@application/use-cases/lesson/UpdateLesson.usecase';
import { DeleteLessonUseCase } from '@application/use-cases/lesson/DeleteLesson.usecase';
import { AttachLessonResourceUseCase } from '@application/use-cases/lesson/AttachLessonResource.usecase';
import { DeleteLessonResourceUseCase } from '@application/use-cases/lesson/DeleteLessonResource.usecase';
import { GetLessonPlaybackUseCase } from '@application/use-cases/lesson/GetLessonPlayback.usecase';
import { CreateCheckoutSessionUseCase } from '@application/use-cases/payment/CreateCheckoutSession.usecase';
import { GetUserPurchasesUseCase } from '@application/use-cases/payment/GetUserPurchases.usecase';
import { AdminListPurchasesUseCase } from '@application/use-cases/payment/AdminListPurchases.usecase';
import { AdminRefundPurchaseUseCase } from '@application/use-cases/payment/AdminRefundPurchase.usecase';
import { AdminManageEnrollmentUseCase } from '@application/use-cases/payment/AdminManageEnrollment.usecase';
import { IssueCertificateUseCase } from '@application/use-cases/certificate/IssueCertificate.usecase';
import { GetUserCertificatesUseCase } from '@application/use-cases/certificate/GetUserCertificates.usecase';
import { DownloadCertificateUseCase } from '@application/use-cases/certificate/DownloadCertificate.usecase';
import { VerifyCertificateUseCase } from '@application/use-cases/certificate/VerifyCertificate.usecase';
import { AdminListCertificatesUseCase } from '@application/use-cases/certificate/AdminListCertificates.usecase';
import { UpdateLessonProgressUseCase } from '@application/use-cases/learning/UpdateLessonProgress.usecase';
import { GetProgramProgressUseCase } from '@application/use-cases/learning/GetProgramProgress.usecase';
import { GetUserDashboardUseCase } from '@application/use-cases/learning/GetUserDashboard.usecase';
import { TrackAnalyticsEventUseCase } from '@application/use-cases/analytics/TrackAnalyticsEvent.usecase';
import { GetAdminAnalyticsOverviewUseCase } from '@application/use-cases/analytics/GetAdminAnalyticsOverview.usecase';
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  ValidationError,
} from '@domain/errors/DomainError';

class StubGateway implements IPaymentGateway {
  readonly provider = 'stripe';
  public refunded: string[] = [];

  async createCheckoutSession(input: { purchaseId: string }) {
    return {
      provider: 'stripe',
      sessionId: `cs_${input.purchaseId}`,
      checkoutUrl: 'https://checkout.stripe.com/test',
    };
  }

  verifyAndParseWebhook(): ParsedPaymentWebhookEvent {
    throw new Error('unused');
  }

  async refundPayment(paymentIntentId: string) {
    this.refunded.push(paymentIntentId);
    return { refundId: 're_1' };
  }
}

describe('Course, Public, Payment, Learning, Certificate & Analytics Use Cases', () => {
  const tmpDir = path.join(os.tmpdir(), `createen-platform-unit-${Date.now()}`);

  afterAll(async () => {
    await fs.promises.rm(tmpDir, { recursive: true, force: true });
  });

  it('covers all remaining platform use cases end to end', async () => {
    const userRepo = new InMemoryUserRepository();
    const mediaRepo = new InMemoryMediaAssetRepository();
    const programRepo = new InMemoryProgramRepository();
    const moduleRepo = new InMemoryModuleRepository();
    const lessonRepo = new InMemoryLessonRepository();
    const leadRepo = new InMemoryContactLeadRepository();
    const enrollmentRepo = new InMemoryEnrollmentRepository();
    const progressRepo = new InMemoryLessonProgressRepository();
    const purchaseRepo = new InMemoryPurchaseRepository();
    const certRepo = new InMemoryCertificateRepository();
    const analyticsRepo = new InMemoryAnalyticsEventRepository();
    const outboxRepo = new InMemoryEmailOutboxRepository();

    const storage = new LocalStorageService(tmpDir, 'secret', 'http://localhost:4000', 'createen');
    const delivery = new LocalMediaService(storage, 'http://localhost:4000');
    const pdfService = new PdfkitService();
    const emailService = new OutboxEmailService(
      outboxRepo,
      new EmailTemplateRenderer(),
      { name: 'Createen', address: 'no-reply@createen.test' },
    );
    const gateway = new StubGateway();

    const learner = User.create({
      id: 'learner-1',
      name: 'Learner',
      email: 'learner@test.com',
      passwordHash: 'h',
      role: 'member',
      tenantId: 'createen',
    });
    await userRepo.create(learner);

    const videoAsset = MediaAsset.create({
      id: 'vid-1',
      tenantId: 'createen',
      uploadedById: 'admin-1',
      purpose: 'lesson_video',
      driver: 'local',
      objectKey: 'createen/video/vid-1.mp4',
      mimeType: 'video/mp4',
      sizeBytes: 100,
      status: 'confirmed',
    });
    await mediaRepo.create(videoAsset);

    const resAsset = MediaAsset.create({
      id: 'doc-1',
      tenantId: 'createen',
      uploadedById: 'admin-1',
      purpose: 'lesson_resource',
      driver: 'local',
      objectKey: 'createen/documents/doc-1.pdf',
      mimeType: 'application/pdf',
      sizeBytes: 100,
      status: 'confirmed',
    });
    await mediaRepo.create(resAsset);

    // Public leads
    const submitLead = new SubmitContactLeadUseCase(leadRepo);
    const listLeads = new ListContactLeadsUseCase(leadRepo);
    await submitLead.execute({ type: 'contact', name: 'A', email: 'A@test.com', subject: 'Hi', message: 'Hello' });
    expect(await listLeads.execute()).toHaveLength(1);

    // Programs, Modules, Lessons, Resources
    const createProgram = new CreateProgramUseCase(programRepo, ['USD', 'NGN']);
    const updateProgram = new UpdateProgramUseCase(programRepo, ['USD', 'NGN']);
    const deleteProgram = new DeleteProgramUseCase(programRepo);
    const listPrograms = new ListProgramsUseCase(programRepo);
    const getCurriculum = new GetProgramCurriculumUseCase(
      programRepo,
      moduleRepo,
      lessonRepo,
      enrollmentRepo,
    );
    const getPublicPrograms = new GetPublicProgramsUseCase(programRepo);
    const getPublicSlug = new GetPublicProgramBySlugUseCase(programRepo, moduleRepo, lessonRepo);

    await expect(
      createProgram.execute({
        tenantId: 'createen',
        title: 'Bad',
        slug: 'bad',
        description: 'Desc',
        priceCents: 100,
        currency: 'EUR',
      }),
    ).rejects.toBeInstanceOf(ValidationError);

    const program = await createProgram.execute({
      tenantId: 'createen',
      title: 'Flagship',
      slug: 'flagship',
      description: 'Desc',
      priceCents: 10000,
      currency: 'USD',
      isPublished: false,
    });
    await expect(getPublicSlug.execute('flagship')).rejects.toBeInstanceOf(NotFoundError);

    await updateProgram.execute(program.id, { isPublished: true });
    expect(await getPublicPrograms.execute('createen')).toHaveLength(1);
    expect(await listPrograms.execute({ tenantId: 'createen' })).toHaveLength(1);

    const createMod = new CreateModuleUseCase(programRepo, moduleRepo);
    const updateMod = new UpdateModuleUseCase(moduleRepo);
    const deleteMod = new DeleteModuleUseCase(moduleRepo);

    const mod = await createMod.execute({ programId: program.id, title: 'M1', sortOrder: 1 });
    await updateMod.execute(mod.id, { title: 'M1 Updated' });

    const createLesson = new CreateLessonUseCase(moduleRepo, lessonRepo, mediaRepo);
    const updateLesson = new UpdateLessonUseCase(lessonRepo, mediaRepo);
    const deleteLesson = new DeleteLessonUseCase(lessonRepo);
    const attachResource = new AttachLessonResourceUseCase(lessonRepo, mediaRepo);
    const deleteResource = new DeleteLessonResourceUseCase(lessonRepo);
    const getPlayback = new GetLessonPlaybackUseCase(
      lessonRepo,
      moduleRepo,
      programRepo,
      enrollmentRepo,
      mediaRepo,
      delivery,
    );

    const lesson = await createLesson.execute({
      moduleId: mod.id,
      title: 'L1',
      slug: 'l1',
      videoAssetId: videoAsset.id,
      sortOrder: 1,
    });
    await updateLesson.execute(lesson.id, { title: 'L1 Updated' });
    const resource = await attachResource.execute({
      lessonId: lesson.id,
      mediaAssetId: resAsset.id,
      title: 'Guide PDF',
    });

    const pubDetail = await getPublicSlug.execute('flagship');
    expect(pubDetail.modules[0].lessons).toHaveLength(1);

    await expect(
      getPlayback.execute({ lessonId: lesson.id, userId: learner.id, userRole: 'member' }),
    ).rejects.toBeInstanceOf(ForbiddenError);

    // Checkout, purchases, refund, enrollment management
    const checkoutUseCase = new CreateCheckoutSessionUseCase(
      userRepo,
      programRepo,
      purchaseRepo,
      enrollmentRepo,
      gateway,
      ['USD', 'NGN'],
    );
    const { purchase } = await checkoutUseCase.execute({
      userId: learner.id,
      userEmail: learner.email,
      tenantId: 'createen',
      programId: program.id,
      successUrl: 'https://app.createen.test/s',
      cancelUrl: 'https://app.createen.test/c',
    });
    expect(await new GetUserPurchasesUseCase(purchaseRepo).execute(learner.id)).toHaveLength(1);
    expect(await new AdminListPurchasesUseCase(purchaseRepo).execute()).toHaveLength(1);

    // Simulate paid & refund
    const paidPurchase = Purchase.create({
      id: 'pur-paid',
      userId: learner.id,
      programId: program.id,
      tenantId: 'createen',
      provider: 'stripe',
      amountCents: 10000,
      currency: 'USD',
    });
    paidPurchase.markPaid('pi_refund_me');
    await purchaseRepo.create(paidPurchase);

    const manageEnrollment = new AdminManageEnrollmentUseCase(
      userRepo,
      programRepo,
      enrollmentRepo,
    );
    await manageEnrollment.execute({ userId: learner.id, programId: program.id, status: 'active' });

    await expect(
      checkoutUseCase.execute({
        userId: learner.id,
        userEmail: learner.email,
        tenantId: 'createen',
        programId: program.id,
        successUrl: 'https://app.createen.test/s',
        cancelUrl: 'https://app.createen.test/c',
      }),
    ).rejects.toBeInstanceOf(ConflictError);

    const refundUseCase = new AdminRefundPurchaseUseCase(purchaseRepo, enrollmentRepo, gateway);
    await refundUseCase.execute(paidPurchase.id);
    expect(gateway.refunded).toEqual(['pi_refund_me']);
    expect((await enrollmentRepo.findByUserAndProgram(learner.id, program.id))?.status).toBe(
      'revoked',
    );
    await expect(refundUseCase.execute(purchase.id)).rejects.toBeInstanceOf(ValidationError);

    // Re-activate enrollment and test playback, curriculum, progress, certificate & analytics
    await manageEnrollment.execute({ userId: learner.id, programId: program.id, status: 'active' });
    const curr = await getCurriculum.execute({
      programId: program.id,
      userId: learner.id,
      includeUnpublished: false,
    });
    expect(curr.isEnrolled).toBe(true);

    const playback = await getPlayback.execute({
      lessonId: lesson.id,
      userId: learner.id,
      userRole: 'member',
    });
    expect(playback.playback?.url).toBeTruthy();
    expect(playback.resources).toHaveLength(1);

    const issueCert = new IssueCertificateUseCase(
      certRepo,
      enrollmentRepo,
      programRepo,
      moduleRepo,
      lessonRepo,
      progressRepo,
      userRepo,
      mediaRepo,
      pdfService,
      storage,
      delivery,
      emailService,
      'https://app.createen.test',
    );
    await expect(
      issueCert.execute({ userId: learner.id, programId: program.id }),
    ).rejects.toBeInstanceOf(ValidationError);

    const updateProgress = new UpdateLessonProgressUseCase(
      lessonRepo,
      moduleRepo,
      programRepo,
      enrollmentRepo,
      progressRepo,
      issueCert,
    );
    const progUpdate = await updateProgress.execute({
      userId: learner.id,
      lessonId: lesson.id,
      watchedSeconds: 90,
      completed: true,
    });
    expect(progUpdate.programProgress.percentage).toBe(100);
    expect(progUpdate.programProgress.certificateIssued).toBe(true);

    // Idempotent re-issue returns existing certificate
    const certs = await new GetUserCertificatesUseCase(certRepo).execute(learner.id);
    expect(certs).toHaveLength(1);
    const again = await issueCert.execute({ userId: learner.id, programId: program.id });
    expect(again.id).toBe(certs[0].id);

    const downloadCert = new DownloadCertificateUseCase(certRepo, mediaRepo, delivery);
    expect(
      (await downloadCert.execute({ certificateId: certs[0].id, userId: learner.id, userRole: 'member' }))
        .download.url,
    ).toBeTruthy();
    await expect(
      downloadCert.execute({ certificateId: certs[0].id, userId: 'other-user', userRole: 'member' }),
    ).rejects.toBeInstanceOf(ForbiddenError);

    const verifyCert = new VerifyCertificateUseCase(certRepo, userRepo, programRepo);
    expect((await verifyCert.execute(certs[0].verificationCode)).valid).toBe(true);
    expect(await new AdminListCertificatesUseCase(certRepo).execute()).toHaveLength(1);

    const getProgProgress = new GetProgramProgressUseCase(
      programRepo,
      moduleRepo,
      lessonRepo,
      progressRepo,
      enrollmentRepo,
    );
    expect((await getProgProgress.execute(learner.id, program.id)).percentage).toBe(100);

    const dashboard = new GetUserDashboardUseCase(
      enrollmentRepo,
      programRepo,
      moduleRepo,
      lessonRepo,
      progressRepo,
      certRepo,
    );
    expect((await dashboard.execute(learner.id)).completedPrograms).toHaveLength(1);

    // Analytics
    const track = new TrackAnalyticsEventUseCase(analyticsRepo);
    await track.execute({ tenantId: 'createen', eventType: 'lesson_view', path: '/lesson/1', ipAddress: '1.2.3.4' });
    const overview = await new GetAdminAnalyticsOverviewUseCase(
      userRepo,
      enrollmentRepo,
      purchaseRepo,
      certRepo,
      analyticsRepo,
    ).execute('createen', 30);
    expect(overview.lessonViews).toBe(1);
    expect(overview.certificatesIssued).toBe(1);

    // Delete resource, lesson, module, program
    await deleteResource.execute(resource.id);
    await deleteLesson.execute(lesson.id);
    await deleteMod.execute(mod.id);
    await deleteProgram.execute(program.id);
    expect(await programRepo.findById(program.id)).toBeNull();
  });
});
