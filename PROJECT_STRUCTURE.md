# Createen Backend — File & Folder Structure

> **Architecture:** Clean Architecture (Express + TypeScript + Prisma + PostgreSQL + Redis + S3/CloudFront/Cloudinary + Stripe + Nodemailer/SES + PDFKit)  
> **Dependency Rule:** `presentation` and `infrastructure` → `application` → `domain` (`domain` has zero external/framework dependencies). Everything is wired in `src/container/di-container.ts`.

---

## Path Aliases (`tsconfig.json` & `jest.config.js`)

| Alias | Resolves To |
| :--- | :--- |
| `@domain/*` | `src/domain/*` |
| `@application/*` | `src/application/*` |
| `@infrastructure/*` | `src/infrastructure/*` |
| `@presentation/*` | `src/presentation/*` |
| `@shared/*` | `src/shared/*` |
| `@container/*` | `src/container/*` |

---

## Complete Project Tree

```text
createen/
├── .env.example                                  # Environment variable template (DB, Redis, Storage, Email, Stripe, JWT)
├── .gitignore                                    # Ignores node_modules, dist, .env, logs, coverage
├── Dockerfile                                    # Multi-stage Node 20 build + runtime running prisma migrate deploy
├── docker-compose.yml                            # Local API + PostgreSQL 16 + Redis 7 services
├── jest.config.js                                # Jest + ts-jest configuration with path alias mapping
├── package.json                                  # Dependencies & scripts (dev, build, start, start:with-worker, worker:email, test)
├── package-lock.json                             # Locked npm dependency tree
├── tsconfig.json                                 # Strict TypeScript config & path aliases
├── README.md                                     # Base Clean Architecture boilerplate guide
├── JET_TASKS.md                                  # All 40 JET tasks (Backend & DevOps) extracted from project tracker
├── INFRASTRUCTURE_PLAN.md                        # Living memory doc of locked infrastructure & integration decisions
├── PROJECT_STRUCTURE.md                          # This file & folder structure reference
│
├── prisma/
│   ├── schema.prisma                             # PostgreSQL Prisma schema (15 models + enums)
│   └── migrations/
│       ├── migration_lock.toml                   # Prisma provider lock (postgresql)
│       └── 20260101000000_init/
│           └── migration.sql                     # Initial users migration SQL
│
├── src/
│   ├── app.ts                                    # Express app setup (helmet, CORS allow-list, JSON+rawBody, morgan, routes, error handlers)
│   ├── server.ts                                 # HTTP server bootstrap, DB/Redis startup, optional email worker, graceful shutdown
│   ├── worker.ts                                 # Standalone email outbox worker entrypoint (`npm run worker:email`)
│   │
│   ├── container/
│   │   └── di-container.ts                       # Composition root wiring repositories, adapters, use cases, middlewares & controllers
│   │
│   ├── domain/                                   # Pure business entities, domain errors & repository contracts
│   │   ├── entities/
│   │   │   ├── AnalyticsEvent.entity.ts          # Platform usage/engagement event entity
│   │   │   ├── AuthToken.entity.ts               # Hashed email verification, password reset & refresh token entity
│   │   │   ├── Certificate.entity.ts             # Issued completion certificate entity
│   │   │   ├── ContactLead.entity.ts             # Public contact & newsletter submission entity
│   │   │   ├── EmailOutbox.entity.ts             # Outbox queue entry entity with retry/backoff state
│   │   │   ├── Enrollment.entity.ts              # User-to-program access entity (active | revoked | completed)
│   │   │   ├── Lesson.entity.ts                  # Lesson & LessonResource entities
│   │   │   ├── LessonProgress.entity.ts          # Learner lesson watch position & completion state
│   │   │   ├── MediaAsset.entity.ts              # Uploaded/generated asset metadata entity (pending | confirmed | deleted)
│   │   │   ├── Module.entity.ts                  # Program curriculum module entity
│   │   │   ├── Program.entity.ts                 # Flagship & future course/program entity
│   │   │   ├── Purchase.entity.ts                # Payment & refund/dispute record entity
│   │   │   ├── User.entity.ts                    # User entity (never serializes passwordHash)
│   │   │   └── WebhookEvent.entity.ts            # Payment webhook idempotency record entity
│   │   ├── errors/
│   │   │   └── DomainError.ts                    # DomainError, NotFoundError, ConflictError, ValidationError, UnauthorizedError, ForbiddenError
│   │   └── repositories/
│   │       ├── IAnalyticsEventRepository.ts
│   │       ├── IAuthTokenRepository.ts
│   │       ├── ICertificateRepository.ts
│   │       ├── IContactLeadRepository.ts
│   │       ├── IEmailOutboxRepository.ts
│   │       ├── IEnrollmentRepository.ts
│   │       ├── ILessonProgressRepository.ts
│   │       ├── ILessonRepository.ts
│   │       ├── IMediaAssetRepository.ts
│   │       ├── IModuleRepository.ts
│   │       ├── IProgramRepository.ts
│   │       ├── IPurchaseRepository.ts
│   │       ├── IUserRepository.ts
│   │       └── IWebhookEventRepository.ts
│   │
│   ├── application/                              # Business use cases, DTOs & outbound service ports
│   │   ├── dtos/
│   │   │   ├── Auth.dto.ts
│   │   │   ├── CertificateAnalytics.dto.ts
│   │   │   ├── Course.dto.ts
│   │   │   ├── CreateUser.dto.ts
│   │   │   ├── Learning.dto.ts
│   │   │   ├── Media.dto.ts
│   │   │   ├── Payment.dto.ts
│   │   │   ├── Profile.dto.ts
│   │   │   └── UpdateUser.dto.ts
│   │   ├── interfaces/
│   │   │   ├── ICacheService.ts                  # Cache, rate-limit counters & session sets port
│   │   │   ├── IEmailService.ts                  # Outbox email service & low-level IEmailSender transport port
│   │   │   ├── IHashService.ts                   # Password hashing port
│   │   │   ├── IMediaDeliveryService.ts          # Signed media playback/download URL port
│   │   │   ├── IPaymentGateway.ts                # Checkout, webhook verification & refund port
│   │   │   ├── IPdfService.ts                    # Receipt & certificate PDF generation port
│   │   │   ├── ISessionService.ts                # Active user session & concurrent-limit port (§17)
│   │   │   ├── IStorageService.ts                # Signed upload, verification, put/get/delete port
│   │   │   └── ITokenService.ts                  # Access/refresh JWT & opaque token hashing port
│   │   └── use-cases/
│   │       ├── analytics/
│   │       │   ├── GetAdminAnalyticsOverview.usecase.ts
│   │       │   └── TrackAnalyticsEvent.usecase.ts
│   │       ├── auth/
│   │       │   ├── AuthTokenIssuer.ts            # Shared access+refresh token & session registration helper
│   │       │   ├── ForgotPassword.usecase.ts
│   │       │   ├── LoginUser.usecase.ts
│   │       │   ├── LogoutUser.usecase.ts
│   │       │   ├── RefreshToken.usecase.ts
│   │       │   ├── RegisterUser.usecase.ts
│   │       │   ├── ResendVerification.usecase.ts
│   │       │   ├── ResetPassword.usecase.ts
│   │       │   └── VerifyEmail.usecase.ts
│   │       ├── certificate/
│   │       │   ├── AdminListCertificates.usecase.ts
│   │       │   ├── DownloadCertificate.usecase.ts
│   │       │   ├── GetUserCertificates.usecase.ts
│   │       │   ├── IssueCertificate.usecase.ts
│   │       │   └── VerifyCertificate.usecase.ts
│   │       ├── learning/
│   │       │   ├── GetProgramProgress.usecase.ts
│   │       │   ├── GetUserDashboard.usecase.ts
│   │       │   └── UpdateLessonProgress.usecase.ts
│   │       ├── lesson/
│   │       │   ├── AttachLessonResource.usecase.ts
│   │       │   ├── CreateLesson.usecase.ts
│   │       │   ├── DeleteLesson.usecase.ts
│   │       │   ├── DeleteLessonResource.usecase.ts
│   │       │   ├── GetLessonPlayback.usecase.ts
│   │       │   └── UpdateLesson.usecase.ts
│   │       ├── media/
│   │       │   ├── CleanupOrphanMedia.usecase.ts
│   │       │   ├── ConfirmUpload.usecase.ts
│   │       │   ├── DeleteMediaAsset.usecase.ts
│   │       │   ├── ListMediaAssets.usecase.ts
│   │       │   └── RequestUploadSignature.usecase.ts
│   │       ├── module/
│   │       │   ├── CreateModule.usecase.ts
│   │       │   ├── DeleteModule.usecase.ts
│   │       │   └── UpdateModule.usecase.ts
│   │       ├── payment/
│   │       │   ├── AdminListPurchases.usecase.ts
│   │       │   ├── AdminManageEnrollment.usecase.ts
│   │       │   ├── AdminRefundPurchase.usecase.ts
│   │       │   ├── CreateCheckoutSession.usecase.ts
│   │       │   ├── GetUserPurchases.usecase.ts
│   │       │   └── HandleStripeWebhook.usecase.ts
│   │       ├── program/
│   │       │   ├── CreateProgram.usecase.ts
│   │       │   ├── CurriculumBuilder.ts          # Shared module + lesson curriculum loader
│   │       │   ├── DeleteProgram.usecase.ts
│   │       │   ├── GetProgramCurriculum.usecase.ts
│   │       │   ├── ListPrograms.usecase.ts
│   │       │   └── UpdateProgram.usecase.ts
│   │       ├── public/
│   │       │   ├── GetPublicProgramBySlug.usecase.ts
│   │       │   ├── GetPublicPrograms.usecase.ts
│   │       │   ├── ListContactLeads.usecase.ts
│   │       │   └── SubmitContactLead.usecase.ts
│   │       └── user/
│   │           ├── ChangePassword.usecase.ts
│   │           ├── CreateUser.usecase.ts
│   │           ├── DeleteUser.usecase.ts
│   │           ├── GetAllUsers.usecase.ts
│   │           ├── GetProfile.usecase.ts
│   │           ├── GetUserById.usecase.ts
│   │           ├── ToggleUserStatus.usecase.ts
│   │           ├── UpdateProfile.usecase.ts
│   │           └── UpdateUser.usecase.ts
│   │
│   ├── infrastructure/                           # Concrete adapters for DB, cache, storage, email, payments, PDF & config
│   │   ├── auth/
│   │   │   ├── JwtTokenService.ts                # jsonwebtoken + SHA-256 opaque token utilities
│   │   │   └── RedisSessionService.ts            # Concurrent-session enforcement via ICacheService (§17)
│   │   ├── cache/
│   │   │   ├── InMemoryCacheService.ts           # Zero-setup TTL cache & set store
│   │   │   └── RedisCacheService.ts              # ioredis cache adapter
│   │   ├── config/
│   │   │   ├── constants.ts                      # APP_NAME & API_PREFIX (/api/v1)
│   │   │   └── env.ts                            # Typed & validated environment configuration
│   │   ├── database/
│   │   │   ├── in-memory/                        # Full in-memory repository suite (DB_DRIVER=memory)
│   │   │   │   ├── InMemoryAnalyticsEventRepository.ts
│   │   │   │   ├── InMemoryAuthTokenRepository.ts
│   │   │   │   ├── InMemoryCertificateRepository.ts
│   │   │   │   ├── InMemoryContactLeadRepository.ts
│   │   │   │   ├── InMemoryEmailOutboxRepository.ts
│   │   │   │   ├── InMemoryEnrollmentRepository.ts
│   │   │   │   ├── InMemoryLessonProgressRepository.ts
│   │   │   │   ├── InMemoryLessonRepository.ts
│   │   │   │   ├── InMemoryMediaAssetRepository.ts
│   │   │   │   ├── InMemoryModuleRepository.ts
│   │   │   │   ├── InMemoryProgramRepository.ts
│   │   │   │   ├── InMemoryPurchaseRepository.ts
│   │   │   │   ├── InMemoryUserRepository.ts
│   │   │   │   └── InMemoryWebhookEventRepository.ts
│   │   │   └── prisma/
│   │   │       ├── client.ts                     # Lazy PrismaClient singleton with @prisma/adapter-pg
│   │   │       ├── connection.ts                 # connectPrisma / disconnectPrisma helpers
│   │   │       └── repositories/                 # PostgreSQL Prisma repository suite (DB_DRIVER=postgres)
│   │   │           ├── PrismaAnalyticsEventRepository.ts
│   │   │           ├── PrismaAuthTokenRepository.ts
│   │   │           ├── PrismaCertificateRepository.ts
│   │   │           ├── PrismaContactLeadRepository.ts
│   │   │           ├── PrismaEmailOutboxRepository.ts
│   │   │           ├── PrismaEnrollmentRepository.ts
│   │   │           ├── PrismaLessonProgressRepository.ts
│   │   │           ├── PrismaLessonRepository.ts
│   │   │           ├── PrismaMediaAssetRepository.ts
│   │   │           ├── PrismaModuleRepository.ts
│   │   │           ├── PrismaProgramRepository.ts
│   │   │           ├── PrismaPurchaseRepository.ts
│   │   │           ├── PrismaUserRepository.ts
│   │   │           └── PrismaWebhookEventRepository.ts
│   │   ├── email/
│   │   │   ├── AwsSesEmailSender.ts              # AWS SES raw MIME sender (`@aws-sdk/client-ses`)
│   │   │   ├── EmailOutboxWorker.ts              # Polling outbox dispatcher with exponential backoff
│   │   │   ├── EmailTemplateRenderer.ts          # Escaped HTML & plain-text transactional templates
│   │   │   ├── NodemailerSmtpSender.ts           # Nodemailer SMTP adapter
│   │   │   ├── NoopEmailSender.ts                # Dev/test logger adapter
│   │   │   └── OutboxEmailService.ts             # Enqueues templated emails with dynamic `from`
│   │   ├── payments/
│   │   │   └── StripePaymentGateway.ts           # Stripe checkout, webhook signature check & refunds
│   │   ├── pdf/
│   │   │   └── PdfkitService.ts                  # Receipt & certificate PDF generator (`pdfkit`)
│   │   ├── services/
│   │   │   └── HashService.ts                    # PBKDF2-SHA512 password hashing & timing-safe compare
│   │   └── storage/                              # Standardized `<rootFolder>/{image,audio,video,documents}/...` layout
│   │       ├── CloudFrontMediaService.ts         # Signed CloudFront playback URLs
│   │       ├── CloudinaryMediaService.ts         # Authenticated signed Cloudinary URLs
│   │       ├── CloudinaryStorageService.ts       # Cloudinary signed upload, verify, put & delete
│   │       ├── LocalMediaService.ts              # HMAC-signed local stream URLs
│   │       ├── LocalStorageService.ts            # Local disk signed upload & storage adapter
│   │       └── S3StorageService.ts               # AWS S3 (`eu-west-1`) presigned upload, head, put & delete
│   │
│   ├── presentation/                             # Express HTTP layer (controllers, routes, validators, docs, middlewares)
│   │   ├── controllers/
│   │   │   ├── analytics.controller.ts
│   │   │   ├── auth.controller.ts
│   │   │   ├── certificate.controller.ts
│   │   │   ├── course.controller.ts
│   │   │   ├── learning.controller.ts
│   │   │   ├── media.controller.ts
│   │   │   ├── payment.controller.ts
│   │   │   ├── public.controller.ts
│   │   │   └── user.controller.ts
│   │   ├── docs/
│   │   │   └── openapi.ts                        # OpenAPI 3.0.3 JSON specification (`GET /api/v1/docs`)
│   │   ├── middlewares/
│   │   │   ├── auth.middleware.ts                # `createAuthMiddleware`, `createOptionalAuthMiddleware`, `requireRole`
│   │   │   ├── error.middleware.ts               # Maps DomainErrors & unexpected exceptions to JSON HTTP responses
│   │   │   ├── notFound.middleware.ts            # 404 ROUTE_NOT_FOUND handler
│   │   │   ├── rateLimit.middleware.ts           # Distributed ICacheService-backed rate limiter
│   │   │   └── validate.middleware.ts            # Zod validator assigning stripped/defaulted values back onto req
│   │   ├── routes/
│   │   │   ├── admin/
│   │   │   │   ├── adminCourse.routes.ts         # `/api/v1/admin/programs|modules|lessons|resources`
│   │   │   │   ├── adminMedia.routes.ts          # `/api/v1/admin/media/*`
│   │   │   │   ├── adminOperations.routes.ts     # `/api/v1/admin/purchases|enrollments|certificates|analytics|leads|email-outbox`
│   │   │   │   └── adminUser.routes.ts           # `/api/v1/admin/users/*`
│   │   │   ├── analytics.routes.ts               # `/api/v1/analytics/*`
│   │   │   ├── auth.routes.ts                    # `/api/v1/auth/*`
│   │   │   ├── certificate.routes.ts             # `/api/v1/certificates/*`
│   │   │   ├── dashboard.routes.ts               # `/api/v1/dashboard`
│   │   │   ├── index.ts                          # Root `/api/v1` router + `/health`, `/ready`, `/docs`
│   │   │   ├── lesson.routes.ts                  # `/api/v1/lessons/:id/playback|progress`
│   │   │   ├── localStorage.routes.ts            # `/api/v1/storage/local/upload|stream` (active when STORAGE_DRIVER=local)
│   │   │   ├── payment.routes.ts                 # `/api/v1/payments/checkout|history`
│   │   │   ├── program.routes.ts                 # `/api/v1/programs/*`
│   │   │   ├── public.routes.ts                  # `/api/v1/public/*`
│   │   │   ├── user.routes.ts                    # `/api/v1/users/me*`
│   │   │   └── webhook.routes.ts                 # `/api/v1/webhooks/stripe`
│   │   └── validators/
│   │       ├── auth.validator.ts
│   │       ├── certificateAnalytics.validator.ts
│   │       ├── course.validator.ts
│   │       ├── learning.validator.ts
│   │       ├── media.validator.ts
│   │       ├── payment.validator.ts
│   │       ├── public.validator.ts
│   │       └── user.validator.ts
│   │
│   └── shared/                                   # Cross-cutting utilities, constants & global types
│       ├── constants/
│       │   └── httpStatus.ts
│       ├── types/
│       │   └── express.d.ts                      # Augments Express.Request with `auth` and `rawBody`
│       └── utils/
│           ├── asyncHandler.ts                   # Wraps async controllers to forward rejections to errorMiddleware
│           ├── logger.ts                         # Structured JSON stdout/stderr logger
│           └── storagePath.ts                    # MIME -> `{image,audio,video,documents}` path helper
│
└── tests/
    ├── unit/
    │   ├── domain/
    │   │   └── EntitiesAndErrors.test.ts
    │   ├── application/
    │   │   └── use-cases/
    │   │       ├── AuthAndUserUseCases.test.ts
    │   │       ├── CreateUser.usecase.test.ts
    │   │       ├── HandleStripeWebhook.usecase.test.ts
    │   │       ├── MediaAndStorageUseCases.test.ts
    │   │       └── PlatformUseCases.test.ts
    │   ├── infrastructure/
    │   │   ├── auth/
    │   │   │   └── RedisSessionService.test.ts
    │   │   ├── cache/
    │   │   │   └── InMemoryCacheService.test.ts
    │   │   ├── email/
    │   │   │   ├── EmailOutboxWorker.test.ts
    │   │   │   └── EmailTemplatesAndMiddlewares.test.ts
    │   │   └── storage/
    │   │       └── StorageFolderStructure.test.ts
    │   └── presentation/
    │       └── middlewares/
    │           └── validate.middleware.test.ts
    ├── integration/
    │   └── presentation/
    │       └── controllers/
    │           └── MvpApiFlows.integration.test.ts
    └── e2e/
        └── CreateenMvp.e2e.test.ts
```

---

## Layer Responsibilities Summary

- **`src/domain/`** — Pure TypeScript business entities, domain invariants, error hierarchy, and repository contracts. Zero framework or SDK imports.
- **`src/application/`** — Single-responsibility use cases (`execute(...)`), input/output DTOs, and outbound ports (`IStorageService`, `IMediaDeliveryService`, `IEmailService`, `IPaymentGateway`, `IPdfService`, `ICacheService`, `ISessionService`, `ITokenService`, `IHashService`).
- **`src/infrastructure/`** — Interchangeable concrete implementations (Prisma PostgreSQL vs In-Memory repositories, Redis vs In-Memory cache, AWS S3/CloudFront vs Cloudinary vs Local storage, Nodemailer SMTP vs AWS SES outbox worker, Stripe gateway, PDFKit generator, JWT/PBKDF2).
- **`src/presentation/`** — Express routes, Zod request validators, thin controllers, rate-limit/auth/error middlewares, and OpenAPI spec.
- **`src/container/di-container.ts`** — Sole composition root that reads `env` and wires concrete adapters into use cases and controllers.
- **`tests/`** — Separated into isolated `unit/` tests, supertest `integration/` tests, and live-HTTP `e2e/` tests.
