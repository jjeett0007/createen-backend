// Set test Stripe keys before importing app/di-container so StripePaymentGateway initializes for real webhook verification.
process.env.STRIPE_SECRET_KEY = 'sk_test_createen_e2e';
process.env.STRIPE_WEBHOOK_SECRET = 'whsec_createen_e2e_secret';

import fs from 'fs';
import http from 'http';
import path from 'path';
import Stripe from 'stripe';
import request from 'supertest';
import { createApp } from '../../src/app';
import { env } from '@infrastructure/config/env';
import {
  cacheService,
  emailOutboxRepository,
  emailOutboxWorker,
  userRepository,
} from '@container/di-container';
import { StripePaymentGateway } from '@infrastructure/payments/StripePaymentGateway';

describe('Createen MVP Full End-to-End Test Suite', () => {
  const app = createApp();
  let server: http.Server;
  let baseUrl: string;

  beforeAll(async () => {
    await new Promise<void>((resolve) => {
      server = app.listen(0, '127.0.0.1', () => resolve());
    });
    const addr = server.address();
    if (!addr || typeof addr === 'string') {
      throw new Error('Failed to bind ephemeral E2E server port');
    }
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  afterAll(async () => {
    jest.restoreAllMocks();
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
    await cacheService.disconnect();
    await fs.promises.rm(path.resolve(env.storage.localDir), { recursive: true, force: true });
  });

  it('executes the complete platform lifecycle over live HTTP', async () => {
    // 1. System & 404 probes
    const healthRes = await fetch(`${baseUrl}/api/v1/health`);
    expect(healthRes.status).toBe(200);

    const readyRes = await fetch(`${baseUrl}/api/v1/ready`);
    expect(readyRes.status).toBe(200);
    const readyBody = (await readyRes.json()) as { status: string };
    expect(readyBody.status).toBe('ready');

    const docsRes = await fetch(`${baseUrl}/api/v1/docs`);
    expect(docsRes.status).toBe(200);

    const notFoundRes = await request(baseUrl).get('/api/v1/non-existent-route');
    expect(notFoundRes.status).toBe(404);
    expect(notFoundRes.body.error.code).toBe('ROUTE_NOT_FOUND');

    // 2. Public contact, newsletter & analytics
    const contactRes = await request(baseUrl).post('/api/v1/public/contact').send({
      name: 'Ada Visitor',
      email: 'ada@visitor.dev',
      subject: 'Cohort Inquiry',
      message: 'Tell me more about the flagship curriculum.',
    });
    expect(contactRes.status).toBe(201);

    const newsletterRes = await request(baseUrl).post('/api/v1/public/newsletter').send({
      name: 'Ada Visitor',
      email: 'ada@visitor.dev',
    });
    expect(newsletterRes.status).toBe(201);

    const trackPublicRes = await request(baseUrl).post('/api/v1/analytics/events').send({
      eventType: 'page_view',
      path: '/',
    });
    expect(trackPublicRes.status).toBe(201);

    // 3. Learner registration, email verification, password reset & session limit (§17)
    const regLearner = await request(baseUrl).post('/api/v1/auth/register').send({
      name: 'E2E Learner',
      email: 'e2e-learner@createen.test',
      password: 'Password123!',
    });
    expect(regLearner.status).toBe(201);
    const learnerId = regLearner.body.data.user.id as string;

    // Extract verification token from DB outbox email
    const pendingBeforeVerify = await emailOutboxRepository.findPendingBatch(20);
    const verifyMail = pendingBeforeVerify.find(
      (m) => m.toAddress === 'e2e-learner@createen.test' && m.template === 'email_verification',
    );
    expect(verifyMail).toBeDefined();
    const verifyUrlStr = String(verifyMail!.payloadJson.verificationUrl);
    const verifyToken = new URL(verifyUrlStr).searchParams.get('token')!;
    expect(verifyToken).toBeTruthy();

    const verifyRes = await request(baseUrl)
      .post('/api/v1/auth/verify-email')
      .send({ token: verifyToken });
    expect(verifyRes.status).toBe(200);
    expect(verifyRes.body.data.verified).toBe(true);

    // Forgot & reset password
    const forgotRes = await request(baseUrl)
      .post('/api/v1/auth/forgot-password')
      .send({ email: 'e2e-learner@createen.test' });
    expect(forgotRes.status).toBe(200);

    const pendingAfterForgot = await emailOutboxRepository.findPendingBatch(30);
    const resetMail = pendingAfterForgot.find(
      (m) => m.toAddress === 'e2e-learner@createen.test' && m.template === 'password_reset',
    );
    expect(resetMail).toBeDefined();
    const resetToken = new URL(String(resetMail!.payloadJson.resetUrl)).searchParams.get('token')!;

    const resetRes = await request(baseUrl)
      .post('/api/v1/auth/reset-password')
      .send({ token: resetToken, newPassword: 'NewPassword456!' });
    expect(resetRes.status).toBe(200);

    // Concurrent-session cap = 2 (§17): 3rd login evicts 1st session
    const login1 = await request(baseUrl)
      .post('/api/v1/auth/login')
      .send({ email: 'e2e-learner@createen.test', password: 'NewPassword456!' });
    const login2 = await request(baseUrl)
      .post('/api/v1/auth/login')
      .send({ email: 'e2e-learner@createen.test', password: 'NewPassword456!' });
    const login3 = await request(baseUrl)
      .post('/api/v1/auth/login')
      .send({ email: 'e2e-learner@createen.test', password: 'NewPassword456!' });

    expect(login1.status).toBe(200);
    expect(login2.status).toBe(200);
    expect(login3.status).toBe(200);

    const evictedCheck = await request(baseUrl)
      .get('/api/v1/users/me')
      .set('Authorization', `Bearer ${login1.body.data.accessToken}`);
    expect(evictedCheck.status).toBe(401);

    const learnerToken = login3.body.data.accessToken as string;
    const activeCheck = await request(baseUrl)
      .get('/api/v1/users/me')
      .set('Authorization', `Bearer ${learnerToken}`);
    expect(activeCheck.status).toBe(200);
    expect(activeCheck.body.data.emailVerifiedAt).not.toBeNull();

    // 4. Admin account setup & login
    await request(baseUrl).post('/api/v1/auth/register').send({
      name: 'E2E Admin',
      email: 'e2e-admin@createen.test',
      password: 'AdminPassword123!',
    });
    const adminUser = await userRepository.findByEmail('e2e-admin@createen.test');
    adminUser!.changeRole('admin');
    await userRepository.update(adminUser!);

    const adminLogin = await request(baseUrl)
      .post('/api/v1/auth/login')
      .send({ email: 'e2e-admin@createen.test', password: 'AdminPassword123!' });
    expect(adminLogin.status).toBe(200);
    const adminToken = adminLogin.body.data.accessToken as string;

    // 5. Admin Media Upload Signatures (image, audio, video, documents) + direct upload + confirm + orphan cleanup
    const uploadAsset = async (
      purpose: 'program_thumbnail' | 'lesson_video' | 'lesson_resource',
      fileName: string,
      mimeType: string,
      bytes: Buffer,
      expectedSubfolder: 'image' | 'audio' | 'video' | 'documents',
    ) => {
      const sigRes = await request(baseUrl)
        .post('/api/v1/admin/media/upload-signature')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ purpose, fileName, mimeType, sizeBytes: bytes.length });
      expect(sigRes.status).toBe(201);
      expect(sigRes.body.data.upload.objectKey).toContain(`createen/${expectedSubfolder}/`);

      const uploadUrl = new URL(sigRes.body.data.upload.uploadUrl as string);
      const putRes = await request(baseUrl)
        .put(`${uploadUrl.pathname}${uploadUrl.search}`)
        .set('Content-Type', mimeType)
        .send(bytes);
      expect(putRes.status).toBe(200);

      const confirmRes = await request(baseUrl)
        .post(`/api/v1/admin/media/${sigRes.body.data.asset.id}/confirm`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(confirmRes.status).toBe(200);
      return confirmRes.body.data.id as string;
    };

    const thumbId = await uploadAsset(
      'program_thumbnail',
      'cover.png',
      'image/png',
      Buffer.from('png-bytes'),
      'image',
    );
    const videoContent = Buffer.from('mp4-video-stream-payload');
    const videoId = await uploadAsset(
      'lesson_video',
      'lesson-paid.mp4',
      'video/mp4',
      videoContent,
      'video',
    );
    const audioId = await uploadAsset(
      'lesson_resource',
      'podcast.mp3',
      'audio/mpeg',
      Buffer.from('mp3-audio-bytes'),
      'audio',
    );
    const docId = await uploadAsset(
      'lesson_resource',
      'guide.pdf',
      'application/pdf',
      Buffer.from('%PDF-1.4 guide'),
      'documents',
    );

    // Create & cleanup an unconfirmed orphan upload
    const orphanSig = await request(baseUrl)
      .post('/api/v1/admin/media/upload-signature')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        purpose: 'lesson_video',
        fileName: 'abandoned.mp4',
        mimeType: 'video/mp4',
        sizeBytes: 50,
      });
    expect(orphanSig.status).toBe(201);

    const cleanupRes = await request(baseUrl)
      .post('/api/v1/admin/media/cleanup-orphans?olderThanHours=0')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(cleanupRes.status).toBe(200);
    expect(cleanupRes.body.data.cleanedCount).toBeGreaterThanOrEqual(1);

    // 6. Admin Program -> Module -> Free Preview & Paid Lessons + Resources
    const programRes = await request(baseUrl)
      .post('/api/v1/admin/programs')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Createen Flagship Bootcamp',
        slug: 'createen-flagship-bootcamp',
        subtitle: 'Complete production track',
        description: 'End-to-end structured digital learning experience.',
        thumbnailAssetId: thumbId,
        priceCents: 25000,
        currency: 'USD',
        isPublished: true,
        isFlagship: true,
      });
    expect(programRes.status).toBe(201);
    const programId = programRes.body.data.id as string;

    const moduleRes = await request(baseUrl)
      .post(`/api/v1/admin/programs/${programId}/modules`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ title: 'Module 1: Foundations', sortOrder: 1 });
    expect(moduleRes.status).toBe(201);
    const moduleId = moduleRes.body.data.id as string;

    const freeLessonRes = await request(baseUrl)
      .post(`/api/v1/admin/modules/${moduleId}/lessons`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Welcome Preview',
        slug: 'welcome-preview',
        sortOrder: 1,
        isFreePreview: true,
        isPublished: true,
      });
    expect(freeLessonRes.status).toBe(201);
    const freeLessonId = freeLessonRes.body.data.id as string;

    const paidLessonRes = await request(baseUrl)
      .post(`/api/v1/admin/modules/${moduleId}/lessons`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Core Masterclass',
        slug: 'core-masterclass',
        videoAssetId: videoId,
        durationSeconds: 300,
        sortOrder: 2,
        isFreePreview: false,
        isPublished: true,
      });
    expect(paidLessonRes.status).toBe(201);
    const paidLessonId = paidLessonRes.body.data.id as string;

    const attachAudioRes = await request(baseUrl)
      .post(`/api/v1/admin/lessons/${paidLessonId}/resources`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ mediaAssetId: audioId, title: 'Audio Companion', sortOrder: 1 });
    expect(attachAudioRes.status).toBe(201);

    const attachDocRes = await request(baseUrl)
      .post(`/api/v1/admin/lessons/${paidLessonId}/resources`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ mediaAssetId: docId, title: 'Workbook PDF', sortOrder: 2 });
    expect(attachDocRes.status).toBe(201);

    // 7. Public catalog & gated playback check BEFORE purchase
    const pubDetail = await request(baseUrl).get(
      '/api/v1/public/programs/createen-flagship-bootcamp',
    );
    expect(pubDetail.status).toBe(200);
    expect(pubDetail.body.data.modules[0].lessons).toHaveLength(2);

    const freePlayback = await request(baseUrl)
      .get(`/api/v1/lessons/${freeLessonId}/playback`)
      .set('Authorization', `Bearer ${learnerToken}`);
    expect(freePlayback.status).toBe(200);

    const gatedBeforePurchase = await request(baseUrl)
      .get(`/api/v1/lessons/${paidLessonId}/playback`)
      .set('Authorization', `Bearer ${learnerToken}`);
    expect(gatedBeforePurchase.status).toBe(403);

    // 8. Checkout + Real Signed Stripe Webhook + PDF Receipt Email + Enrollment
    jest
      .spyOn(StripePaymentGateway.prototype, 'createCheckoutSession')
      .mockResolvedValueOnce({
        provider: 'stripe',
        sessionId: 'cs_e2e_session_1',
        checkoutUrl: 'https://checkout.stripe.com/c/pay/cs_e2e_session_1',
      });

    const checkoutRes = await request(baseUrl)
      .post('/api/v1/payments/checkout')
      .set('Authorization', `Bearer ${learnerToken}`)
      .send({
        programId,
        currency: 'USD',
        successUrl: 'https://app.createen.test/success',
        cancelUrl: 'https://app.createen.test/cancel',
      });
    expect(checkoutRes.status).toBe(201);
    const purchaseId = checkoutRes.body.data.purchase.id as string;

    const stripeClient = new Stripe('sk_test_createen_e2e');
    const webhookPayload = JSON.stringify({
      id: 'evt_e2e_checkout_1',
      object: 'event',
      type: 'checkout.session.completed',
      data: {
        object: {
          id: 'cs_e2e_session_1',
          payment_intent: 'pi_e2e_1',
          metadata: { purchaseId, userId: learnerId, programId },
        },
      },
    });
    const stripeSig = stripeClient.webhooks.generateTestHeaderString({
      payload: webhookPayload,
      secret: 'whsec_createen_e2e_secret',
    });

    const webhookRes = await request(baseUrl)
      .post('/api/v1/webhooks/stripe')
      .set('Content-Type', 'application/json')
      .set('stripe-signature', stripeSig)
      .send(webhookPayload);
    expect(webhookRes.status).toBe(200);
    expect(webhookRes.body.data).toEqual({ received: true, duplicate: false });

    // Payment history shows paid purchase + receiptAssetId
    const historyRes = await request(baseUrl)
      .get('/api/v1/payments/history')
      .set('Authorization', `Bearer ${learnerToken}`);
    expect(historyRes.status).toBe(200);
    expect(historyRes.body.data[0].status).toBe('paid');
    expect(historyRes.body.data[0].receiptAssetId).toBeTruthy();

    // 9. Enrolled playback + stream actual uploaded video bytes
    const paidPlayback = await request(baseUrl)
      .get(`/api/v1/lessons/${paidLessonId}/playback`)
      .set('Authorization', `Bearer ${learnerToken}`);
    expect(paidPlayback.status).toBe(200);
    expect(paidPlayback.body.data.resources).toHaveLength(2);

    const streamUrl = new URL(paidPlayback.body.data.playback.url as string);
    const streamedVideo = await request(baseUrl).get(`${streamUrl.pathname}${streamUrl.search}`);
    expect(streamedVideo.status).toBe(200);
    expect(Buffer.from(streamedVideo.body).toString()).toBe(videoContent.toString());

    // 10. Lesson progress -> resume pointer -> 100% completion -> auto-certificate PDF
    const prog1 = await request(baseUrl)
      .patch(`/api/v1/lessons/${freeLessonId}/progress`)
      .set('Authorization', `Bearer ${learnerToken}`)
      .send({ watchedSeconds: 30, completed: true });
    expect(prog1.status).toBe(200);
    expect(prog1.body.data.programProgress.percentage).toBe(50);

    const progressOverview = await request(baseUrl)
      .get(`/api/v1/programs/${programId}/progress`)
      .set('Authorization', `Bearer ${learnerToken}`);
    expect(progressOverview.status).toBe(200);
    expect(progressOverview.body.data.resumeLessonId).toBe(paidLessonId);

    const prog2 = await request(baseUrl)
      .patch(`/api/v1/lessons/${paidLessonId}/progress`)
      .set('Authorization', `Bearer ${learnerToken}`)
      .send({ watchedSeconds: 300, completed: true });
    expect(prog2.status).toBe(200);
    expect(prog2.body.data.programProgress.percentage).toBe(100);
    expect(prog2.body.data.programProgress.certificateIssued).toBe(true);

    // Dashboard & Certificate PDF download + public verification
    const dashRes = await request(baseUrl)
      .get('/api/v1/dashboard')
      .set('Authorization', `Bearer ${learnerToken}`);
    expect(dashRes.status).toBe(200);
    expect(dashRes.body.data.completedPrograms).toHaveLength(1);
    expect(dashRes.body.data.certificates).toHaveLength(1);

    const cert = dashRes.body.data.certificates[0];
    const certDownloadRes = await request(baseUrl)
      .get(`/api/v1/certificates/${cert.id}/download`)
      .set('Authorization', `Bearer ${learnerToken}`);
    expect(certDownloadRes.status).toBe(200);

    const certUrl = new URL(certDownloadRes.body.data.download.url as string);
    const certPdfRes = await request(baseUrl).get(`${certUrl.pathname}${certUrl.search}`);
    expect(certPdfRes.status).toBe(200);
    expect(Buffer.from(certPdfRes.body).subarray(0, 5).toString()).toBe('%PDF-');

    const verifyCertRes = await request(baseUrl).get(
      `/api/v1/certificates/verify/${cert.verificationCode}`,
    );
    expect(verifyCertRes.status).toBe(200);
    expect(verifyCertRes.body.data.valid).toBe(true);
    expect(verifyCertRes.body.data.recipientName).toBe('E2E Learner');

    // 11. Admin operations & email outbox worker drain
    const adminAnalytics = await request(baseUrl)
      .get('/api/v1/admin/analytics/overview')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(adminAnalytics.status).toBe(200);
    expect(adminAnalytics.body.data.paidPurchases).toBe(1);
    expect(adminAnalytics.body.data.revenueCentsByCurrency.USD).toBe(25000);
    expect(adminAnalytics.body.data.certificatesIssued).toBe(1);

    const leadsRes = await request(baseUrl)
      .get('/api/v1/admin/leads')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(leadsRes.status).toBe(200);
    expect(leadsRes.body.data).toHaveLength(2);

    let sentCount = 0;
    while ((await emailOutboxRepository.countPending()) > 0) {
      sentCount += await emailOutboxWorker.runOnce();
    }
    expect(sentCount).toBeGreaterThanOrEqual(10);
    expect(await emailOutboxRepository.countPending()).toBe(0);
  });
});
