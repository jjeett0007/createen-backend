import { Router } from 'express';
import { cacheService, authRateLimitMiddleware } from '@container/di-container';
import { env } from '@infrastructure/config/env';
import { getPrisma } from '@infrastructure/database/prisma/client';
import { HttpStatus } from '@shared/constants/httpStatus';
import { openApiSpec } from '@presentation/docs/openapi';

import publicRoutes from '@presentation/routes/public.routes';
import authRoutes from '@presentation/routes/auth.routes';
import userRoutes from '@presentation/routes/user.routes';
import programRoutes from '@presentation/routes/program.routes';
import lessonRoutes from '@presentation/routes/lesson.routes';
import dashboardRoutes from '@presentation/routes/dashboard.routes';
import paymentRoutes from '@presentation/routes/payment.routes';
import webhookRoutes from '@presentation/routes/webhook.routes';
import certificateRoutes from '@presentation/routes/certificate.routes';
import analyticsRoutes from '@presentation/routes/analytics.routes';
import localStorageRoutes from '@presentation/routes/localStorage.routes';

import adminUserRoutes from '@presentation/routes/admin/adminUser.routes';
import adminMediaRoutes from '@presentation/routes/admin/adminMedia.routes';
import adminCourseRoutes from '@presentation/routes/admin/adminCourse.routes';
import adminOperationsRoutes from '@presentation/routes/admin/adminOperations.routes';

const router = Router();

router.get('/health', (_req, res) => {
  res.status(HttpStatus.OK).json({ status: 'ok', timestamp: new Date().toISOString() });
});

router.get('/ready', async (_req, res) => {
  const cacheOk = await cacheService.ping();
  let dbOk = true;

  if (env.dbDriver === 'postgres') {
    try {
      await getPrisma().$queryRaw`SELECT 1`;
    } catch {
      dbOk = false;
    }
  }

  const isReady = cacheOk && dbOk;
  res.status(isReady ? HttpStatus.OK : 503).json({
    status: isReady ? 'ready' : 'degraded',
    checks: {
      database: env.dbDriver === 'postgres' ? (dbOk ? 'ok' : 'down') : 'memory',
      cache: env.cacheDriver === 'redis' ? (cacheOk ? 'ok' : 'down') : 'memory',
    },
    timestamp: new Date().toISOString(),
  });
});

router.get('/docs', (_req, res) => {
  res.status(HttpStatus.OK).json(openApiSpec);
});

// Public & Auth
router.use('/public', publicRoutes);
router.use('/auth', authRateLimitMiddleware, authRoutes);

// User-facing
router.use('/users', userRoutes);
router.use('/programs', programRoutes);
router.use('/lessons', lessonRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/payments', paymentRoutes);
router.use('/certificates', certificateRoutes);
router.use('/analytics', analyticsRoutes);

// Webhooks
router.use('/webhooks', webhookRoutes);

// Local signed storage dev driver
if (env.storage.driver === 'local') {
  router.use('/storage/local', localStorageRoutes);
}

// Admin-facing
router.use('/admin/users', adminUserRoutes);
router.use('/admin/media', adminMediaRoutes);
router.use('/admin', adminCourseRoutes);
router.use('/admin', adminOperationsRoutes);

export default router;
