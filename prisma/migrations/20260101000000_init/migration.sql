-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('admin', 'member', 'viewer');

-- CreateEnum
CREATE TYPE "AuthTokenType" AS ENUM ('email_verification', 'password_reset', 'refresh');

-- CreateEnum
CREATE TYPE "StorageDriver" AS ENUM ('local', 's3', 'cloudinary');

-- CreateEnum
CREATE TYPE "MediaPurpose" AS ENUM ('lesson_video', 'lesson_resource', 'program_thumbnail', 'certificate_pdf', 'receipt_pdf');

-- CreateEnum
CREATE TYPE "MediaStatus" AS ENUM ('pending', 'confirmed', 'deleted');

-- CreateEnum
CREATE TYPE "EnrollmentStatus" AS ENUM ('active', 'revoked', 'completed');

-- CreateEnum
CREATE TYPE "PurchaseStatus" AS ENUM ('pending', 'paid', 'failed', 'refunded', 'disputed');

-- CreateEnum
CREATE TYPE "EmailStatus" AS ENUM ('pending', 'processing', 'sent', 'failed');

-- CreateEnum
CREATE TYPE "ContactLeadType" AS ENUM ('contact', 'newsletter');

-- CreateTable
CREATE TABLE "users" (
    "id"              TEXT         NOT NULL,
    "name"            TEXT         NOT NULL,
    "email"           TEXT         NOT NULL,
    "passwordHash"    TEXT         NOT NULL,
    "role"            "UserRole"   NOT NULL,
    "tenantId"        TEXT         NOT NULL,
    "emailVerifiedAt" TIMESTAMP(3),
    "isActive"        BOOLEAN      NOT NULL DEFAULT true,
    "lastLoginAt"     TIMESTAMP(3),
    "createdAt"       TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt"       TIMESTAMP(3) NOT NULL,
    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "auth_tokens" (
    "id"        TEXT            NOT NULL,
    "userId"    TEXT            NOT NULL,
    "type"      "AuthTokenType" NOT NULL,
    "tokenHash" TEXT            NOT NULL,
    "expiresAt" TIMESTAMP(3)    NOT NULL,
    "usedAt"    TIMESTAMP(3),
    "revokedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3)    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "auth_tokens_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "media_assets" (
    "id"           TEXT            NOT NULL,
    "tenantId"     TEXT            NOT NULL,
    "uploadedById" TEXT            NOT NULL,
    "purpose"      "MediaPurpose"  NOT NULL,
    "driver"       "StorageDriver" NOT NULL,
    "objectKey"    TEXT            NOT NULL,
    "publicUrl"    TEXT,
    "mimeType"     TEXT            NOT NULL,
    "sizeBytes"    INTEGER         NOT NULL,
    "status"       "MediaStatus"   NOT NULL DEFAULT 'pending',
    "createdAt"    TIMESTAMP(3)    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt"    TIMESTAMP(3)    NOT NULL,
    CONSTRAINT "media_assets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "programs" (
    "id"               TEXT         NOT NULL,
    "tenantId"         TEXT         NOT NULL,
    "title"            TEXT         NOT NULL,
    "slug"             TEXT         NOT NULL,
    "subtitle"         TEXT,
    "description"      TEXT         NOT NULL,
    "thumbnailAssetId" TEXT,
    "priceCents"       INTEGER      NOT NULL,
    "currency"         TEXT         NOT NULL DEFAULT 'USD',
    "isPublished"      BOOLEAN      NOT NULL DEFAULT false,
    "isFlagship"       BOOLEAN      NOT NULL DEFAULT false,
    "createdAt"        TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt"        TIMESTAMP(3) NOT NULL,
    CONSTRAINT "programs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "modules" (
    "id"          TEXT         NOT NULL,
    "programId"   TEXT         NOT NULL,
    "title"       TEXT         NOT NULL,
    "description" TEXT,
    "sortOrder"   INTEGER      NOT NULL,
    "createdAt"   TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt"   TIMESTAMP(3) NOT NULL,
    CONSTRAINT "modules_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lessons" (
    "id"              TEXT         NOT NULL,
    "moduleId"        TEXT         NOT NULL,
    "title"           TEXT         NOT NULL,
    "slug"            TEXT         NOT NULL,
    "description"     TEXT,
    "contentText"     TEXT,
    "videoAssetId"    TEXT,
    "durationSeconds" INTEGER,
    "sortOrder"       INTEGER      NOT NULL,
    "isFreePreview"   BOOLEAN      NOT NULL DEFAULT false,
    "isPublished"     BOOLEAN      NOT NULL DEFAULT true,
    "createdAt"       TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt"       TIMESTAMP(3) NOT NULL,
    CONSTRAINT "lessons_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lesson_resources" (
    "id"        TEXT         NOT NULL,
    "lessonId"  TEXT         NOT NULL,
    "assetId"   TEXT         NOT NULL,
    "label"     TEXT         NOT NULL,
    "sortOrder" INTEGER      NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "lesson_resources_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "purchases" (
    "id"                      TEXT             NOT NULL,
    "userId"                  TEXT             NOT NULL,
    "programId"               TEXT             NOT NULL,
    "tenantId"                TEXT             NOT NULL,
    "provider"                TEXT             NOT NULL DEFAULT 'stripe',
    "providerSessionId"       TEXT,
    "providerPaymentIntentId" TEXT,
    "amountCents"             INTEGER          NOT NULL,
    "currency"                TEXT             NOT NULL DEFAULT 'USD',
    "status"                  "PurchaseStatus" NOT NULL DEFAULT 'pending',
    "receiptAssetId"          TEXT,
    "paidAt"                  TIMESTAMP(3),
    "refundedAt"              TIMESTAMP(3),
    "failureReason"           TEXT,
    "createdAt"               TIMESTAMP(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt"               TIMESTAMP(3)     NOT NULL,
    CONSTRAINT "purchases_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "enrollments" (
    "id"          TEXT               NOT NULL,
    "userId"      TEXT               NOT NULL,
    "programId"   TEXT               NOT NULL,
    "purchaseId"  TEXT,
    "status"      "EnrollmentStatus" NOT NULL DEFAULT 'active',
    "enrolledAt"  TIMESTAMP(3)       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),
    "createdAt"   TIMESTAMP(3)       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt"   TIMESTAMP(3)       NOT NULL,
    CONSTRAINT "enrollments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lesson_progress" (
    "id"             TEXT         NOT NULL,
    "userId"         TEXT         NOT NULL,
    "lessonId"       TEXT         NOT NULL,
    "watchedSeconds" INTEGER      NOT NULL DEFAULT 0,
    "isCompleted"    BOOLEAN      NOT NULL DEFAULT false,
    "completedAt"    TIMESTAMP(3),
    "lastAccessedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt"      TIMESTAMP(3) NOT NULL,
    CONSTRAINT "lesson_progress_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "webhook_events" (
    "id"          TEXT         NOT NULL,
    "provider"    TEXT         NOT NULL,
    "eventId"     TEXT         NOT NULL,
    "eventType"   TEXT         NOT NULL,
    "payloadJson" JSONB        NOT NULL,
    "processedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt"   TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "webhook_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "certificates" (
    "id"               TEXT         NOT NULL,
    "userId"           TEXT         NOT NULL,
    "programId"        TEXT         NOT NULL,
    "enrollmentId"     TEXT         NOT NULL,
    "verificationCode" TEXT         NOT NULL,
    "mediaAssetId"     TEXT         NOT NULL,
    "issuedAt"         TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt"        TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "certificates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "email_outbox" (
    "id"              TEXT          NOT NULL,
    "fromName"        TEXT,
    "fromAddress"     TEXT          NOT NULL,
    "toAddress"       TEXT          NOT NULL,
    "subject"         TEXT          NOT NULL,
    "template"        TEXT          NOT NULL,
    "payloadJson"     JSONB         NOT NULL,
    "htmlBody"        TEXT          NOT NULL,
    "textBody"        TEXT          NOT NULL,
    "attachmentsJson" JSONB,
    "status"          "EmailStatus" NOT NULL DEFAULT 'pending',
    "attempts"        INTEGER       NOT NULL DEFAULT 0,
    "maxAttempts"     INTEGER       NOT NULL DEFAULT 5,
    "lastError"       TEXT,
    "nextAttemptAt"   TIMESTAMP(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "sentAt"          TIMESTAMP(3),
    "createdAt"       TIMESTAMP(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt"       TIMESTAMP(3)  NOT NULL,
    CONSTRAINT "email_outbox_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "analytics_events" (
    "id"           TEXT         NOT NULL,
    "tenantId"     TEXT         NOT NULL,
    "userId"       TEXT,
    "eventType"    TEXT         NOT NULL,
    "entityType"   TEXT,
    "entityId"     TEXT,
    "path"         TEXT,
    "metadataJson" JSONB,
    "ipAddress"    TEXT,
    "userAgent"    TEXT,
    "createdAt"    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "analytics_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "contact_leads" (
    "id"        TEXT              NOT NULL,
    "type"      "ContactLeadType" NOT NULL,
    "name"      TEXT,
    "email"     TEXT              NOT NULL,
    "subject"   TEXT,
    "message"   TEXT,
    "createdAt" TIMESTAMP(3)      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "contact_leads_pkey" PRIMARY KEY ("id")
);

-- CreateUniqueIndex
CREATE UNIQUE INDEX "users_email_key"                              ON "users"("email");
CREATE UNIQUE INDEX "auth_tokens_tokenHash_key"                   ON "auth_tokens"("tokenHash");
CREATE UNIQUE INDEX "media_assets_objectKey_key"                  ON "media_assets"("objectKey");
CREATE UNIQUE INDEX "programs_slug_key"                           ON "programs"("slug");
CREATE UNIQUE INDEX "lessons_moduleId_slug_key"                   ON "lessons"("moduleId", "slug");
CREATE UNIQUE INDEX "purchases_providerSessionId_key"             ON "purchases"("providerSessionId");
CREATE UNIQUE INDEX "purchases_providerPaymentIntentId_key"       ON "purchases"("providerPaymentIntentId");
CREATE UNIQUE INDEX "enrollments_purchaseId_key"                  ON "enrollments"("purchaseId");
CREATE UNIQUE INDEX "enrollments_userId_programId_key"            ON "enrollments"("userId", "programId");
CREATE UNIQUE INDEX "lesson_progress_userId_lessonId_key"         ON "lesson_progress"("userId", "lessonId");
CREATE UNIQUE INDEX "webhook_events_eventId_key"                  ON "webhook_events"("eventId");
CREATE UNIQUE INDEX "certificates_enrollmentId_key"               ON "certificates"("enrollmentId");
CREATE UNIQUE INDEX "certificates_verificationCode_key"           ON "certificates"("verificationCode");
CREATE UNIQUE INDEX "certificates_userId_programId_key"           ON "certificates"("userId", "programId");

-- CreateIndex (performance)
CREATE INDEX "users_tenantId_idx"                                 ON "users"("tenantId");
CREATE INDEX "auth_tokens_userId_type_idx"                        ON "auth_tokens"("userId", "type");
CREATE INDEX "auth_tokens_expiresAt_idx"                          ON "auth_tokens"("expiresAt");
CREATE INDEX "media_assets_tenantId_idx"                          ON "media_assets"("tenantId");
CREATE INDEX "media_assets_uploadedById_idx"                      ON "media_assets"("uploadedById");
CREATE INDEX "media_assets_status_createdAt_idx"                  ON "media_assets"("status", "createdAt");
CREATE INDEX "programs_tenantId_idx"                              ON "programs"("tenantId");
CREATE INDEX "programs_isPublished_idx"                           ON "programs"("isPublished");
CREATE INDEX "modules_programId_sortOrder_idx"                    ON "modules"("programId", "sortOrder");
CREATE INDEX "lessons_moduleId_sortOrder_idx"                     ON "lessons"("moduleId", "sortOrder");
CREATE INDEX "purchases_userId_idx"                               ON "purchases"("userId");
CREATE INDEX "purchases_programId_idx"                            ON "purchases"("programId");
CREATE INDEX "purchases_tenantId_status_idx"                      ON "purchases"("tenantId", "status");
CREATE INDEX "enrollments_programId_idx"                          ON "enrollments"("programId");
CREATE INDEX "lesson_progress_lessonId_idx"                       ON "lesson_progress"("lessonId");
CREATE INDEX "analytics_events_tenantId_eventType_createdAt_idx"  ON "analytics_events"("tenantId", "eventType", "createdAt");
CREATE INDEX "analytics_events_userId_idx"                        ON "analytics_events"("userId");
CREATE INDEX "webhook_events_provider_eventType_idx"              ON "webhook_events"("provider", "eventType");
CREATE INDEX "email_outbox_status_nextAttemptAt_idx"              ON "email_outbox"("status", "nextAttemptAt");
CREATE INDEX "email_outbox_toAddress_idx"                         ON "email_outbox"("toAddress");
CREATE INDEX "contact_leads_type_createdAt_idx"                   ON "contact_leads"("type", "createdAt");
CREATE INDEX "contact_leads_email_idx"                            ON "contact_leads"("email");

-- AddForeignKey
ALTER TABLE "auth_tokens"      ADD CONSTRAINT "auth_tokens_userId_fkey"           FOREIGN KEY ("userId")           REFERENCES "users"("id")        ON DELETE CASCADE  ON UPDATE CASCADE;
ALTER TABLE "media_assets"     ADD CONSTRAINT "media_assets_uploadedById_fkey"    FOREIGN KEY ("uploadedById")     REFERENCES "users"("id")        ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "programs"         ADD CONSTRAINT "programs_thumbnailAssetId_fkey"    FOREIGN KEY ("thumbnailAssetId") REFERENCES "media_assets"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "modules"          ADD CONSTRAINT "modules_programId_fkey"            FOREIGN KEY ("programId")        REFERENCES "programs"("id")     ON DELETE CASCADE  ON UPDATE CASCADE;
ALTER TABLE "lessons"          ADD CONSTRAINT "lessons_moduleId_fkey"             FOREIGN KEY ("moduleId")         REFERENCES "modules"("id")      ON DELETE CASCADE  ON UPDATE CASCADE;
ALTER TABLE "lessons"          ADD CONSTRAINT "lessons_videoAssetId_fkey"         FOREIGN KEY ("videoAssetId")     REFERENCES "media_assets"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "lesson_resources" ADD CONSTRAINT "lesson_resources_lessonId_fkey"    FOREIGN KEY ("lessonId")         REFERENCES "lessons"("id")      ON DELETE CASCADE  ON UPDATE CASCADE;
ALTER TABLE "lesson_resources" ADD CONSTRAINT "lesson_resources_assetId_fkey"     FOREIGN KEY ("assetId")          REFERENCES "media_assets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "purchases"        ADD CONSTRAINT "purchases_userId_fkey"             FOREIGN KEY ("userId")           REFERENCES "users"("id")        ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "purchases"        ADD CONSTRAINT "purchases_programId_fkey"          FOREIGN KEY ("programId")        REFERENCES "programs"("id")     ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "purchases"        ADD CONSTRAINT "purchases_receiptAssetId_fkey"     FOREIGN KEY ("receiptAssetId")   REFERENCES "media_assets"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "enrollments"      ADD CONSTRAINT "enrollments_userId_fkey"           FOREIGN KEY ("userId")           REFERENCES "users"("id")        ON DELETE CASCADE  ON UPDATE CASCADE;
ALTER TABLE "enrollments"      ADD CONSTRAINT "enrollments_programId_fkey"        FOREIGN KEY ("programId")        REFERENCES "programs"("id")     ON DELETE CASCADE  ON UPDATE CASCADE;
ALTER TABLE "enrollments"      ADD CONSTRAINT "enrollments_purchaseId_fkey"       FOREIGN KEY ("purchaseId")       REFERENCES "purchases"("id")    ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "lesson_progress"  ADD CONSTRAINT "lesson_progress_userId_fkey"       FOREIGN KEY ("userId")           REFERENCES "users"("id")        ON DELETE CASCADE  ON UPDATE CASCADE;
ALTER TABLE "lesson_progress"  ADD CONSTRAINT "lesson_progress_lessonId_fkey"     FOREIGN KEY ("lessonId")         REFERENCES "lessons"("id")      ON DELETE CASCADE  ON UPDATE CASCADE;
ALTER TABLE "analytics_events" ADD CONSTRAINT "analytics_events_userId_fkey"      FOREIGN KEY ("userId")           REFERENCES "users"("id")        ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "certificates"     ADD CONSTRAINT "certificates_userId_fkey"          FOREIGN KEY ("userId")           REFERENCES "users"("id")        ON DELETE CASCADE  ON UPDATE CASCADE;
ALTER TABLE "certificates"     ADD CONSTRAINT "certificates_programId_fkey"       FOREIGN KEY ("programId")        REFERENCES "programs"("id")     ON DELETE CASCADE  ON UPDATE CASCADE;
ALTER TABLE "certificates"     ADD CONSTRAINT "certificates_enrollmentId_fkey"    FOREIGN KEY ("enrollmentId")     REFERENCES "enrollments"("id")  ON DELETE CASCADE  ON UPDATE CASCADE;
ALTER TABLE "certificates"     ADD CONSTRAINT "certificates_mediaAssetId_fkey"    FOREIGN KEY ("mediaAssetId")     REFERENCES "media_assets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
