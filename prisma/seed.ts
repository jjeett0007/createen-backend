/**
 * Prisma seed script — creates the initial admin user and default tenant.
 *
 * Usage:
 *   npx ts-node -r tsconfig-paths/register prisma/seed.ts
 *   # or via package.json prisma.seed field (see package.json)
 *
 * Environment variables required (from .env):
 *   DATABASE_URL   — PostgreSQL connection string
 *   ADMIN_EMAIL    — email for the first admin account (default: admin@createen.io)
 *   ADMIN_PASSWORD — initial password (default: ChangeMe123!)
 *   ADMIN_NAME     — display name (default: Super Admin)
 *   TENANT_ID      — platform tenant ID (default: createen)
 */

import { PrismaClient } from '@prisma/client';
import crypto from 'crypto';
import dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient();

// ─── Minimal PBKDF2-SHA512 hash (mirrors HashService) ────────────────────────
function hashPassword(plain: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto
    .pbkdf2Sync(plain, salt, 100_000, 64, 'sha512')
    .toString('hex');
  return `pbkdf2:sha512:100000:${salt}:${hash}`;
}

async function main() {
  const tenantId = process.env.TENANT_ID ?? 'createen';
  const adminEmail = process.env.ADMIN_EMAIL ?? 'admin@createen.io';
  const adminPassword = process.env.ADMIN_PASSWORD ?? 'ChangeMe123!';
  const adminName = process.env.ADMIN_NAME ?? 'Super Admin';

  console.log(`\nSeeding database for tenant: ${tenantId}`);

  // ── 1. Admin user ────────────────────────────────────────────────────────
  const existing = await prisma.user.findUnique({ where: { email: adminEmail } });

  if (existing) {
    console.log(`  ✓ Admin user already exists (${adminEmail}) — skipping`);
  } else {
    const id = crypto.randomUUID();
    await prisma.user.create({
      data: {
        id,
        name: adminName,
        email: adminEmail,
        passwordHash: hashPassword(adminPassword),
        role: 'admin',
        tenantId,
        emailVerifiedAt: new Date(), // pre-verified for admin seed
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });
    console.log(`  ✓ Created admin user: ${adminEmail} (id: ${id})`);
    console.log(`  ⚠  IMPORTANT: Change the admin password immediately after first login!`);
  }

  // ── 2. Example published program (optional demo data) ───────────────────
  if (process.env.SEED_DEMO_PROGRAM === 'true') {
    const existing = await prisma.program.findUnique({ where: { slug: 'welcome-to-createen' } });
    if (!existing) {
      const programId = crypto.randomUUID();
      const moduleId = crypto.randomUUID();
      const lessonId = crypto.randomUUID();

      await prisma.program.create({
        data: {
          id: programId,
          tenantId,
          title: 'Welcome to Createen',
          slug: 'welcome-to-createen',
          subtitle: 'Your first step on the platform',
          description: 'A short demo program to verify the platform end-to-end.',
          priceCents: 0,
          currency: 'USD',
          isPublished: true,
          isFlagship: false,
          createdAt: new Date(),
          updatedAt: new Date(),
          modules: {
            create: {
              id: moduleId,
              title: 'Module 1 — Getting Started',
              sortOrder: 1,
              createdAt: new Date(),
              updatedAt: new Date(),
              lessons: {
                create: {
                  id: lessonId,
                  title: 'Welcome Lesson',
                  slug: 'welcome-lesson',
                  contentText: 'Welcome to Createen! This is your first free-preview lesson.',
                  sortOrder: 1,
                  isFreePreview: true,
                  isPublished: true,
                  createdAt: new Date(),
                  updatedAt: new Date(),
                },
              },
            },
          },
        },
      });
      console.log(`  ✓ Created demo program: welcome-to-createen`);
    } else {
      console.log(`  ✓ Demo program already exists — skipping`);
    }
  }

  console.log('\nSeed complete.\n');
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
