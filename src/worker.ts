import { env } from '@infrastructure/config/env';
import { emailOutboxWorker, cacheService } from '@container/di-container';
import { connectPrisma, disconnectPrisma } from '@infrastructure/database/prisma/connection';
import { logger } from '@shared/utils/logger';

async function runWorker(): Promise<void> {
  if (env.dbDriver === 'postgres') {
    await connectPrisma();
  }

  emailOutboxWorker.start();

  const shutdown = async (signal: string) => {
    logger.info(`${signal} received, stopping email worker`);
    emailOutboxWorker.stop();
    if (env.dbDriver === 'postgres') await disconnectPrisma();
    await cacheService.disconnect();
    process.exit(0);
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

runWorker().catch((err) => {
  logger.error('Failed to start worker', { error: err instanceof Error ? err.message : err });
  process.exit(1);
});
