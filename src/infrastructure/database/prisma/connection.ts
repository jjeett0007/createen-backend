import { getPrisma } from '@infrastructure/database/prisma/client';
import { logger } from '@shared/utils/logger';

export async function connectPrisma(): Promise<void> {
  await getPrisma().$connect();
  logger.info('PostgreSQL connected (Prisma)');
}

export async function disconnectPrisma(): Promise<void> {
  await getPrisma().$disconnect();
}
