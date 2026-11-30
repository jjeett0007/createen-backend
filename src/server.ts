import { createApp } from './app';
import { env } from '@infrastructure/config/env';
import { cacheService, emailOutboxWorker } from '@container/di-container';
import { connectPrisma, disconnectPrisma } from '@infrastructure/database/prisma/connection';
import { logger } from '@shared/utils/logger';
import { initSentry, shutdownSentry } from '@infrastructure/monitoring/sentry';

function shouldStartEmailWorker(): boolean {
  return (
    env.email.enableWorker ||
    process.argv.includes('--with-worker') ||
    process.env.npm_config_with_worker === 'true'
  );
}

async function bootstrap(): Promise<void> {
  // ── Sentry error monitoring (T-055) ────────────────────────────────────────
  initSentry();

  if (env.dbDriver === 'postgres') {
    await connectPrisma();
  } else {
    logger.info('Using in-memory repository (DB_DRIVER=memory) — no database required');
  }

  if (env.cacheDriver === 'redis') {
    const ok = await cacheService.ping();
    logger.info(ok ? 'Redis connected' : 'Redis ping failed on startup; continuing with lazy retry');
  } else {
    logger.info('Using in-memory cache (CACHE_DRIVER=memory)');
  }

  const workerEnabled = shouldStartEmailWorker();
  if (workerEnabled) {
    emailOutboxWorker.start();
  }

  const app = createApp();

  const server = app.listen(env.port, () => {
    logger.info(`${env.nodeEnv} server listening on port ${env.port}`);
  });

  const shutdown = (signal: string) => {
    logger.info(`${signal} received, shutting down gracefully`);
    if (workerEnabled) {
      emailOutboxWorker.stop();
    }
    server.close(async () => {
      if (env.dbDriver === 'postgres') await disconnectPrisma();
      await cacheService.disconnect();
      await shutdownSentry();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

bootstrap().catch((err) => {
  logger.error('Failed to start server', { error: err instanceof Error ? err.message : err });
  process.exit(1);
});
