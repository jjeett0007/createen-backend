import fs from 'fs';
import path from 'path';
import request from 'supertest';
import { createApp } from '../../../../src/app';
import { env } from '@infrastructure/config/env';
import { userRepository } from '@container/di-container';

describe('Createen MVP API Integration Flows (User & Admin)', () => {
  const app = createApp();

  afterAll(async () => {
    await fs.promises.rm(path.resolve(env.storage.localDir), { recursive: true, force: true });
  });

  it('covers system health, auth/RBAC, admin media+courses, gated playback, progress, auto-certificate, and analytics', async () => {
    // 1. Health, readiness, OpenAPI docs
    const health = await request(app).get('/api/v1/health');
    expect(health.status).toBe(200);

    const ready = await request(app).get('/api/v1/ready');
    expect(ready.status).toBe(200);
    expect(ready.body.status).toBe('ready');

    const docs = await request(app).get('/api/v1/docs');
    expect(docs.status).toBe(200);
    expect(docs.body.openapi).toBe('3.0.3');

    // 2. Register & login learner
    const regLearner = await request(app).post('/api/v1/auth/register').send({
      name: 'Learner One',
      email: 'learner1@example.com',
      password: 'Password123!',
    });
    expect(regLearner.status).toBe(201);
    expect(regLearner.body.data.user.role).toBe('member');
    expect(regLearner.body.data.user.passwordHash).toBeUndefined();

    const loginLearner = await request(app).post('/api/v1/auth/login').send({
      email: 'learner1@example.com',
      password: 'Password123!',
    });
    expect(loginLearner.status).toBe(200);
    const learnerToken = loginLearner.body.data.accessToken as string;
    const learnerRefresh = loginLearner.body.data.refreshToken as string;
    const learnerId = loginLearner.body.data.user.id as string;

    // 3. Learner profile & RBAC guard
    const meRes = await request(app)
      .get('/api/v1/users/me')
      .set('Authorization', `Bearer ${learnerToken}`);
    expect(meRes.status).toBe(200);

    const updateMeRes = await request(app)
      .patch('/api/v1/users/me')
      .set('Authorization', `Bearer ${learnerToken}`)
      .send({ name: 'Learner Updated' });
    expect(updateMeRes.status).toBe(200);
    expect(updateMeRes.body.data.name).toBe('Learner Updated');

    const forbiddenAdmin = await request(app)
      .get('/api/v1/admin/programs')
      .set('Authorization', `Bearer ${learnerToken}`);
    expect(forbiddenAdmin.status).toBe(403);

    // 4. Register admin, promote in repo, and login as admin
    await request(app).post('/api/v1/auth/register').send({
      name: 'Admin User',
      email: 'admin@createen.local',
      password: 'AdminPassword123!',
    });
    const adminUser = await userRepository.findByEmail('admin@createen.local');
    expect(adminUser).not.toBeNull();
    adminUser!.changeRole('admin');
    await userRepository.update(adminUser!);

    const loginAdmin = await request(app).post('/api/v1/auth/login').send({
      email: 'admin@createen.local',
      password: 'AdminPassword123!',
    });
    expect(loginAdmin.status).toBe(200);
    const adminToken = loginAdmin.body.data.accessToken as string;

    // 5. Admin requests signed upload -> uploads directly to signed URL -> confirms upload
    const sigRes = await request(app)
      .post('/api/v1/admin/media/upload-signature')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        purpose: 'lesson_video',
        fileName: 'intro.mp4',
        mimeType: 'video/mp4',
        sizeBytes: 12,
      });
    expect(sigRes.status).toBe(201);
    const assetId = sigRes.body.data.asset.id as string;
    const uploadUrl = new URL(sigRes.body.data.upload.uploadUrl as string);

    const putRes = await request(app)
      .put(`${uploadUrl.pathname}${uploadUrl.search}`)
      .set('Content-Type', 'video/mp4')
      .send(Buffer.from('fake-mp4-bin'));
    expect(putRes.status).toBe(200);

    const confirmRes = await request(app)
      .post(`/api/v1/admin/media/${assetId}/confirm`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(confirmRes.status).toBe(200);
    expect(confirmRes.body.data.status).toBe('confirmed');

    // 6. Admin creates Program -> Module -> Lesson
    const progRes = await request(app)
      .post('/api/v1/admin/programs')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Createen Flagship',
        slug: 'createen-flagship',
        description: 'Structured flagship curriculum',
        priceCents: 15000,
        currency: 'USD',
        isPublished: true,
        isFlagship: true,
      });
    expect(progRes.status).toBe(201);
    const programId = progRes.body.data.id as string;

    const modRes = await request(app)
      .post(`/api/v1/admin/programs/${programId}/modules`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ title: 'Module 1', sortOrder: 1 });
    expect(modRes.status).toBe(201);
    const moduleId = modRes.body.data.id as string;

    const lessonRes = await request(app)
      .post(`/api/v1/admin/modules/${moduleId}/lessons`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Lesson 1',
        slug: 'lesson-1',
        videoAssetId: assetId,
        durationSeconds: 120,
        sortOrder: 1,
        isFreePreview: false,
        isPublished: true,
      });
    expect(lessonRes.status).toBe(201);
    const lessonId = lessonRes.body.data.id as string;

    // 7. Public catalog & contact/newsletter
    const pubList = await request(app).get('/api/v1/public/programs');
    expect(pubList.status).toBe(200);
    expect(pubList.body.data).toHaveLength(1);

    const pubDetail = await request(app).get('/api/v1/public/programs/createen-flagship');
    expect(pubDetail.status).toBe(200);
    expect(pubDetail.body.data.modules[0].lessons[0].videoAssetId).toBeUndefined();

    const contactRes = await request(app).post('/api/v1/public/contact').send({
      name: 'Prospect',
      email: 'prospect@example.com',
      subject: 'Question',
      message: 'When does enrollment open?',
    });
    expect(contactRes.status).toBe(201);

    // 8. Gated playback before vs after enrollment
    const deniedPlayback = await request(app)
      .get(`/api/v1/lessons/${lessonId}/playback`)
      .set('Authorization', `Bearer ${learnerToken}`);
    expect(deniedPlayback.status).toBe(403);

    const enrollRes = await request(app)
      .post('/api/v1/admin/enrollments')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ userId: learnerId, programId, status: 'active' });
    expect(enrollRes.status).toBe(200);

    const allowedPlayback = await request(app)
      .get(`/api/v1/lessons/${lessonId}/playback`)
      .set('Authorization', `Bearer ${learnerToken}`);
    expect(allowedPlayback.status).toBe(200);
    expect(allowedPlayback.body.data.playback.url).toContain('/api/v1/storage/local/stream');

    // 9. Lesson progress -> 100% completion -> auto-certificate -> download & verify
    const progressRes = await request(app)
      .patch(`/api/v1/lessons/${lessonId}/progress`)
      .set('Authorization', `Bearer ${learnerToken}`)
      .send({ watchedSeconds: 120, completed: true });
    expect(progressRes.status).toBe(200);
    expect(progressRes.body.data.programProgress.percentage).toBe(100);
    expect(progressRes.body.data.programProgress.certificateIssued).toBe(true);

    const dashboardRes = await request(app)
      .get('/api/v1/dashboard')
      .set('Authorization', `Bearer ${learnerToken}`);
    expect(dashboardRes.status).toBe(200);
    expect(dashboardRes.body.data.completedPrograms).toHaveLength(1);
    expect(dashboardRes.body.data.certificates).toHaveLength(1);

    const certId = dashboardRes.body.data.certificates[0].id as string;
    const verificationCode = dashboardRes.body.data.certificates[0].verificationCode as string;

    const certDownload = await request(app)
      .get(`/api/v1/certificates/${certId}/download`)
      .set('Authorization', `Bearer ${learnerToken}`);
    expect(certDownload.status).toBe(200);
    expect(certDownload.body.data.download.url).toContain('/api/v1/storage/local/stream');

    const verifyCert = await request(app).get(`/api/v1/certificates/verify/${verificationCode}`);
    expect(verifyCert.status).toBe(200);
    expect(verifyCert.body.data.valid).toBe(true);

    // 10. Admin analytics overview & outbox count
    const analyticsRes = await request(app)
      .get('/api/v1/admin/analytics/overview')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(analyticsRes.status).toBe(200);
    expect(analyticsRes.body.data.registrations).toBe(2);
    expect(analyticsRes.body.data.certificatesIssued).toBe(1);

    const outboxRes = await request(app)
      .get('/api/v1/admin/email-outbox/pending-count')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(outboxRes.status).toBe(200);
    expect(outboxRes.body.data.pendingCount).toBeGreaterThanOrEqual(4);

    // 11. Token refresh & logout invalidates access token
    const refreshed = await request(app)
      .post('/api/v1/auth/refresh')
      .send({ refreshToken: learnerRefresh });
    expect(refreshed.status).toBe(200);

    const logoutRes = await request(app)
      .post('/api/v1/auth/logout')
      .set('Authorization', `Bearer ${refreshed.body.data.accessToken}`)
      .send({ refreshToken: refreshed.body.data.refreshToken });
    expect(logoutRes.status).toBe(204);

    const afterLogout = await request(app)
      .get('/api/v1/users/me')
      .set('Authorization', `Bearer ${refreshed.body.data.accessToken}`);
    expect(afterLogout.status).toBe(401);
  });
});
