import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { env } from '@infrastructure/config/env';

/**
 * Single shared PrismaClient (Prisma 6 engine-free client + pg driver adapter).
 * Created lazily so DB_DRIVER=memory never needs DATABASE_URL.
 */
let client: PrismaClient | null = null;

export function getPrisma(): PrismaClient {
  if (!client) {
    if (!env.databaseUrl) {
      throw new Error('DATABASE_URL is not set but DB_DRIVER=postgres');
    }
    const adapter = new PrismaPg({ connectionString: env.databaseUrl });
    client = new PrismaClient({ adapter });
  }
  return client;
}
