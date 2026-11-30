import { User } from '@domain/entities/User.entity';
import { AuthToken } from '@domain/entities/AuthToken.entity';
import { EmailOutbox } from '@domain/entities/EmailOutbox.entity';
import { MediaAsset } from '@domain/entities/MediaAsset.entity';
import { Program } from '@domain/entities/Program.entity';
import { Module } from '@domain/entities/Module.entity';
import { Lesson, LessonResource } from '@domain/entities/Lesson.entity';
import { Purchase } from '@domain/entities/Purchase.entity';
import { Enrollment } from '@domain/entities/Enrollment.entity';
import { LessonProgress } from '@domain/entities/LessonProgress.entity';
import { Certificate } from '@domain/entities/Certificate.entity';
import { AnalyticsEvent } from '@domain/entities/AnalyticsEvent.entity';
import { ContactLead } from '@domain/entities/ContactLead.entity';
import {
  ConflictError,
  DomainError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
  ValidationError,
} from '@domain/errors/DomainError';

describe('Domain Entities & Errors', () => {
  it('User mutators and toJSON omit passwordHash', () => {
    const user = User.create({
      id: 'u1',
      name: 'Jet',
      email: 'jet@createen.test',
      passwordHash: 'secret-hash',
      role: 'member',
      tenantId: 'createen',
    });

    expect(user.isActive).toBe(true);
    expect(user.emailVerifiedAt).toBeNull();

    user.rename('Jet Dosumu');
    user.changeRole('admin');
    user.verifyEmail(new Date('2026-11-27T00:00:00Z'));
    user.changePasswordHash('new-hash');
    user.recordLogin(new Date('2026-11-27T01:00:00Z'));
    user.setActive(false);

    const json = user.toJSON() as Record<string, unknown>;
    expect(json.name).toBe('Jet Dosumu');
    expect(json.role).toBe('admin');
    expect(json.isActive).toBe(false);
    expect(json.passwordHash).toBeUndefined();
  });

  it('AuthToken lifecycle handles active, expired, used, and revoked states', () => {
    const future = new Date(Date.now() + 60_000);
    const past = new Date(Date.now() - 60_000);

    const active = AuthToken.create({
      id: 't1',
      userId: 'u1',
      type: 'email_verification',
      tokenHash: 'h1',
      expiresAt: future,
    });
    expect(active.isActive()).toBe(true);
    active.markUsed();
    expect(active.isActive()).toBe(false);

    const revoked = AuthToken.create({
      id: 't2',
      userId: 'u1',
      type: 'refresh',
      tokenHash: 'h2',
      expiresAt: future,
    });
    revoked.revoke();
    expect(revoked.isActive()).toBe(false);

    const expired = AuthToken.create({
      id: 't3',
      userId: 'u1',
      type: 'password_reset',
      tokenHash: 'h3',
      expiresAt: past,
    });
    expect(expired.isExpired()).toBe(true);
    expect(expired.isActive()).toBe(false);
  });

  it('EmailOutbox retries until maxAttempts then marks failed', () => {
    const outbox = EmailOutbox.create({
      id: 'e1',
      fromName: 'Createen',
      fromAddress: 'no-reply@createen.test',
      toAddress: 'a@b.com',
      subject: 'Subj',
      template: 'welcome',
      payloadJson: {},
      htmlBody: '<p>hi</p>',
      textBody: 'hi',
      attachments: [],
      maxAttempts: 2,
    });

    outbox.markProcessing();
    outbox.markFailed('SMTP down', 1000);
    expect(outbox.status).toBe('pending');
    expect(outbox.attempts).toBe(1);

    outbox.markProcessing();
    outbox.markFailed('SMTP still down', 1000);
    expect(outbox.status).toBe('failed');
    expect(outbox.lastError).toBe('SMTP still down');

    outbox.markSent();
    expect(outbox.status).toBe('sent');
    expect(outbox.lastError).toBeNull();
  });

  it('Purchase, Enrollment, LessonProgress, MediaAsset, Program, Module, Lesson, Certificate, Analytics, ContactLead behave correctly', () => {
    const media = MediaAsset.create({
      id: 'm1',
      tenantId: 'createen',
      uploadedById: 'u1',
      purpose: 'lesson_video',
      driver: 'local',
      objectKey: 'createen/video/m1.mp4',
      mimeType: 'video/mp4',
      sizeBytes: 100,
    });
    media.confirm('https://media.createen.test/m1.mp4');
    expect(media.status).toBe('confirmed');
    media.markDeleted();
    expect(media.status).toBe('deleted');

    const program = Program.create({
      id: 'p1',
      tenantId: 'createen',
      title: 'Course',
      slug: 'course',
      description: 'Desc',
      priceCents: 5000,
      currency: 'usd',
    });
    expect(program.currency).toBe('USD');
    program.updateDetails({ title: 'Course V2', currency: 'ngn', isPublished: true });
    expect(program.title).toBe('Course V2');
    expect(program.currency).toBe('NGN');
    expect(program.isPublished).toBe(true);

    const mod = Module.create({ id: 'mod1', programId: 'p1', title: 'Mod', sortOrder: 1 });
    mod.updateDetails({ title: 'Mod Updated', sortOrder: 2 });
    expect(mod.sortOrder).toBe(2);

    const lesson = Lesson.create({
      id: 'l1',
      moduleId: 'mod1',
      title: 'L1',
      slug: 'l1',
      sortOrder: 1,
    });
    lesson.updateDetails({ isFreePreview: true, durationSeconds: 120 });
    expect(lesson.isFreePreview).toBe(true);

    const resource = LessonResource.create({
      id: 'r1',
      lessonId: 'l1',
      mediaAssetId: 'm1',
      title: 'Slides',
      sortOrder: 1,
    });
    expect(resource.toJSON().title).toBe('Slides');

    const purchase = Purchase.create({
      id: 'pur1',
      userId: 'u1',
      programId: 'p1',
      tenantId: 'createen',
      provider: 'stripe',
      amountCents: 5000,
      currency: 'usd',
    });
    purchase.attachSession('cs_1');
    purchase.markPaid('pi_1');
    purchase.attachReceiptAsset('m1');
    expect(purchase.status).toBe('paid');
    purchase.markFailed('card declined');
    expect(purchase.status).toBe('failed');
    purchase.markDisputed('chargeback');
    expect(purchase.status).toBe('disputed');
    purchase.markRefunded();
    expect(purchase.status).toBe('refunded');

    const enrollment = Enrollment.create({ id: 'en1', userId: 'u1', programId: 'p1' });
    expect(enrollment.hasAccess()).toBe(true);
    enrollment.revoke();
    expect(enrollment.hasAccess()).toBe(false);
    enrollment.activate('pur1');
    expect(enrollment.hasAccess()).toBe(true);
    enrollment.markCompleted();
    expect(enrollment.status).toBe('completed');

    const lp = LessonProgress.create({ id: 'lp1', userId: 'u1', lessonId: 'l1' });
    lp.updateProgress(50, false);
    lp.updateProgress(20, true); // watchedSeconds should not regress below 50
    expect(lp.watchedSeconds).toBe(50);
    expect(lp.isCompleted).toBe(true);

    const cert = Certificate.create({
      id: 'c1',
      userId: 'u1',
      programId: 'p1',
      enrollmentId: 'en1',
      verificationCode: 'CRT-1234',
      mediaAssetId: 'm1',
    });
    expect(cert.toJSON().verificationCode).toBe('CRT-1234');

    const evt = AnalyticsEvent.create({
      id: 'a1',
      tenantId: 'createen',
      eventType: 'page_view',
      path: '/',
    });
    expect(evt.toJSON().eventType).toBe('page_view');

    const lead = ContactLead.create({
      id: 'cl1',
      type: 'newsletter',
      email: 'lead@test.com',
    });
    expect(lead.toJSON().email).toBe('lead@test.com');
  });

  it('DomainError subclasses assign expected error codes', () => {
    expect(new DomainError('msg', 'CUSTOM').code).toBe('CUSTOM');
    expect(new NotFoundError('User', '1').code).toBe('NOT_FOUND');
    expect(new ConflictError('dup').code).toBe('CONFLICT');
    expect(new ValidationError('bad').code).toBe('VALIDATION_ERROR');
    expect(new UnauthorizedError().code).toBe('UNAUTHORIZED');
    expect(new ForbiddenError().code).toBe('FORBIDDEN');
  });
});
