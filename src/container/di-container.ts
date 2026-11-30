import { env } from '@infrastructure/config/env';
import { getPrisma } from '@infrastructure/database/prisma/client';

import { IUserRepository } from '@domain/repositories/IUserRepository';
import { IAuthTokenRepository } from '@domain/repositories/IAuthTokenRepository';
import { IEmailOutboxRepository } from '@domain/repositories/IEmailOutboxRepository';
import { IMediaAssetRepository } from '@domain/repositories/IMediaAssetRepository';
import { IProgramRepository } from '@domain/repositories/IProgramRepository';
import { IModuleRepository } from '@domain/repositories/IModuleRepository';
import { ILessonRepository } from '@domain/repositories/ILessonRepository';
import { IContactLeadRepository } from '@domain/repositories/IContactLeadRepository';
import { IPurchaseRepository } from '@domain/repositories/IPurchaseRepository';
import { IEnrollmentRepository } from '@domain/repositories/IEnrollmentRepository';
import { ILessonProgressRepository } from '@domain/repositories/ILessonProgressRepository';
import { IWebhookEventRepository } from '@domain/repositories/IWebhookEventRepository';
import { ICertificateRepository } from '@domain/repositories/ICertificateRepository';
import { IAnalyticsEventRepository } from '@domain/repositories/IAnalyticsEventRepository';

import { InMemoryUserRepository } from '@infrastructure/database/in-memory/InMemoryUserRepository';
import { InMemoryAuthTokenRepository } from '@infrastructure/database/in-memory/InMemoryAuthTokenRepository';
import { InMemoryEmailOutboxRepository } from '@infrastructure/database/in-memory/InMemoryEmailOutboxRepository';
import { InMemoryMediaAssetRepository } from '@infrastructure/database/in-memory/InMemoryMediaAssetRepository';
import { InMemoryProgramRepository } from '@infrastructure/database/in-memory/InMemoryProgramRepository';
import { InMemoryModuleRepository } from '@infrastructure/database/in-memory/InMemoryModuleRepository';
import { InMemoryLessonRepository } from '@infrastructure/database/in-memory/InMemoryLessonRepository';
import { InMemoryContactLeadRepository } from '@infrastructure/database/in-memory/InMemoryContactLeadRepository';
import { InMemoryPurchaseRepository } from '@infrastructure/database/in-memory/InMemoryPurchaseRepository';
import { InMemoryEnrollmentRepository } from '@infrastructure/database/in-memory/InMemoryEnrollmentRepository';
import { InMemoryLessonProgressRepository } from '@infrastructure/database/in-memory/InMemoryLessonProgressRepository';
import { InMemoryWebhookEventRepository } from '@infrastructure/database/in-memory/InMemoryWebhookEventRepository';
import { InMemoryCertificateRepository } from '@infrastructure/database/in-memory/InMemoryCertificateRepository';
import { InMemoryAnalyticsEventRepository } from '@infrastructure/database/in-memory/InMemoryAnalyticsEventRepository';

import { PrismaUserRepository } from '@infrastructure/database/prisma/repositories/PrismaUserRepository';
import { PrismaAuthTokenRepository } from '@infrastructure/database/prisma/repositories/PrismaAuthTokenRepository';
import { PrismaEmailOutboxRepository } from '@infrastructure/database/prisma/repositories/PrismaEmailOutboxRepository';
import { PrismaMediaAssetRepository } from '@infrastructure/database/prisma/repositories/PrismaMediaAssetRepository';
import { PrismaProgramRepository } from '@infrastructure/database/prisma/repositories/PrismaProgramRepository';
import { PrismaModuleRepository } from '@infrastructure/database/prisma/repositories/PrismaModuleRepository';
import { PrismaLessonRepository } from '@infrastructure/database/prisma/repositories/PrismaLessonRepository';
import { PrismaContactLeadRepository } from '@infrastructure/database/prisma/repositories/PrismaContactLeadRepository';
import { PrismaPurchaseRepository } from '@infrastructure/database/prisma/repositories/PrismaPurchaseRepository';
import { PrismaEnrollmentRepository } from '@infrastructure/database/prisma/repositories/PrismaEnrollmentRepository';
import { PrismaLessonProgressRepository } from '@infrastructure/database/prisma/repositories/PrismaLessonProgressRepository';
import { PrismaWebhookEventRepository } from '@infrastructure/database/prisma/repositories/PrismaWebhookEventRepository';
import { PrismaCertificateRepository } from '@infrastructure/database/prisma/repositories/PrismaCertificateRepository';
import { PrismaAnalyticsEventRepository } from '@infrastructure/database/prisma/repositories/PrismaAnalyticsEventRepository';

import { ICacheService } from '@application/interfaces/ICacheService';
import { IEmailSender } from '@application/interfaces/IEmailService';
import { IStorageService } from '@application/interfaces/IStorageService';
import { IMediaDeliveryService } from '@application/interfaces/IMediaDeliveryService';

import { InMemoryCacheService } from '@infrastructure/cache/InMemoryCacheService';
import { RedisCacheService } from '@infrastructure/cache/RedisCacheService';
import { HashService } from '@infrastructure/services/HashService';
import { JwtTokenService } from '@infrastructure/auth/JwtTokenService';
import { RedisSessionService } from '@infrastructure/auth/RedisSessionService';

import { EmailTemplateRenderer } from '@infrastructure/email/EmailTemplateRenderer';
import { NodemailerSmtpSender } from '@infrastructure/email/NodemailerSmtpSender';
import { AwsSesEmailSender } from '@infrastructure/email/AwsSesEmailSender';
import { NoopEmailSender } from '@infrastructure/email/NoopEmailSender';
import { OutboxEmailService } from '@infrastructure/email/OutboxEmailService';
import { EmailOutboxWorker } from '@infrastructure/email/EmailOutboxWorker';

import { LocalStorageService } from '@infrastructure/storage/LocalStorageService';
import { S3StorageService } from '@infrastructure/storage/S3StorageService';
import { CloudinaryStorageService } from '@infrastructure/storage/CloudinaryStorageService';
import { LocalMediaService } from '@infrastructure/storage/LocalMediaService';
import { CloudFrontMediaService } from '@infrastructure/storage/CloudFrontMediaService';
import { CloudinaryMediaService } from '@infrastructure/storage/CloudinaryMediaService';

import { StripePaymentGateway } from '@infrastructure/payments/StripePaymentGateway';
import { PdfkitService } from '@infrastructure/pdf/PdfkitService';

import { AuthTokenIssuer } from '@application/use-cases/auth/AuthTokenIssuer';
import { RegisterUserUseCase } from '@application/use-cases/auth/RegisterUser.usecase';
import { VerifyEmailUseCase } from '@application/use-cases/auth/VerifyEmail.usecase';
import { ResendVerificationUseCase } from '@application/use-cases/auth/ResendVerification.usecase';
import { LoginUserUseCase } from '@application/use-cases/auth/LoginUser.usecase';
import { RefreshTokenUseCase } from '@application/use-cases/auth/RefreshToken.usecase';
import { LogoutUserUseCase } from '@application/use-cases/auth/LogoutUser.usecase';
import { ForgotPasswordUseCase } from '@application/use-cases/auth/ForgotPassword.usecase';
import { ResetPasswordUseCase } from '@application/use-cases/auth/ResetPassword.usecase';

import { CreateUserUseCase } from '@application/use-cases/user/CreateUser.usecase';
import { GetUserByIdUseCase } from '@application/use-cases/user/GetUserById.usecase';
import { GetAllUsersUseCase } from '@application/use-cases/user/GetAllUsers.usecase';
import { UpdateUserUseCase } from '@application/use-cases/user/UpdateUser.usecase';
import { DeleteUserUseCase } from '@application/use-cases/user/DeleteUser.usecase';
import { GetProfileUseCase } from '@application/use-cases/user/GetProfile.usecase';
import { UpdateProfileUseCase } from '@application/use-cases/user/UpdateProfile.usecase';
import { ChangePasswordUseCase } from '@application/use-cases/user/ChangePassword.usecase';
import { ToggleUserStatusUseCase } from '@application/use-cases/user/ToggleUserStatus.usecase';

import { RequestUploadSignatureUseCase } from '@application/use-cases/media/RequestUploadSignature.usecase';
import { ConfirmUploadUseCase } from '@application/use-cases/media/ConfirmUpload.usecase';
import { ListMediaAssetsUseCase } from '@application/use-cases/media/ListMediaAssets.usecase';
import { DeleteMediaAssetUseCase } from '@application/use-cases/media/DeleteMediaAsset.usecase';
import { CleanupOrphanMediaUseCase } from '@application/use-cases/media/CleanupOrphanMedia.usecase';

import { GetPublicProgramsUseCase } from '@application/use-cases/public/GetPublicPrograms.usecase';
import { GetPublicProgramBySlugUseCase } from '@application/use-cases/public/GetPublicProgramBySlug.usecase';
import { SubmitContactLeadUseCase } from '@application/use-cases/public/SubmitContactLead.usecase';
import { ListContactLeadsUseCase } from '@application/use-cases/public/ListContactLeads.usecase';

import { CreateProgramUseCase } from '@application/use-cases/program/CreateProgram.usecase';
import { UpdateProgramUseCase } from '@application/use-cases/program/UpdateProgram.usecase';
import { DeleteProgramUseCase } from '@application/use-cases/program/DeleteProgram.usecase';
import { ListProgramsUseCase } from '@application/use-cases/program/ListPrograms.usecase';
import { GetProgramCurriculumUseCase } from '@application/use-cases/program/GetProgramCurriculum.usecase';

import { CreateModuleUseCase } from '@application/use-cases/module/CreateModule.usecase';
import { UpdateModuleUseCase } from '@application/use-cases/module/UpdateModule.usecase';
import { DeleteModuleUseCase } from '@application/use-cases/module/DeleteModule.usecase';

import { CreateLessonUseCase } from '@application/use-cases/lesson/CreateLesson.usecase';
import { UpdateLessonUseCase } from '@application/use-cases/lesson/UpdateLesson.usecase';
import { DeleteLessonUseCase } from '@application/use-cases/lesson/DeleteLesson.usecase';
import { AttachLessonResourceUseCase } from '@application/use-cases/lesson/AttachLessonResource.usecase';
import { DeleteLessonResourceUseCase } from '@application/use-cases/lesson/DeleteLessonResource.usecase';
import { GetLessonPlaybackUseCase } from '@application/use-cases/lesson/GetLessonPlayback.usecase';

import { CreateCheckoutSessionUseCase } from '@application/use-cases/payment/CreateCheckoutSession.usecase';
import { HandleStripeWebhookUseCase } from '@application/use-cases/payment/HandleStripeWebhook.usecase';
import { GetUserPurchasesUseCase } from '@application/use-cases/payment/GetUserPurchases.usecase';
import { AdminListPurchasesUseCase } from '@application/use-cases/payment/AdminListPurchases.usecase';
import { AdminRefundPurchaseUseCase } from '@application/use-cases/payment/AdminRefundPurchase.usecase';
import { AdminManageEnrollmentUseCase } from '@application/use-cases/payment/AdminManageEnrollment.usecase';

import { UpdateLessonProgressUseCase } from '@application/use-cases/learning/UpdateLessonProgress.usecase';
import { GetProgramProgressUseCase } from '@application/use-cases/learning/GetProgramProgress.usecase';
import { GetUserDashboardUseCase } from '@application/use-cases/learning/GetUserDashboard.usecase';

import { IssueCertificateUseCase } from '@application/use-cases/certificate/IssueCertificate.usecase';
import { GetUserCertificatesUseCase } from '@application/use-cases/certificate/GetUserCertificates.usecase';
import { DownloadCertificateUseCase } from '@application/use-cases/certificate/DownloadCertificate.usecase';
import { VerifyCertificateUseCase } from '@application/use-cases/certificate/VerifyCertificate.usecase';
import { AdminListCertificatesUseCase } from '@application/use-cases/certificate/AdminListCertificates.usecase';

import { TrackAnalyticsEventUseCase } from '@application/use-cases/analytics/TrackAnalyticsEvent.usecase';
import { GetAdminAnalyticsOverviewUseCase } from '@application/use-cases/analytics/GetAdminAnalyticsOverview.usecase';

import {
  createAuthMiddleware,
  createOptionalAuthMiddleware,
} from '@presentation/middlewares/auth.middleware';
import { createRateLimitMiddleware } from '@presentation/middlewares/rateLimit.middleware';
import { AuthController } from '@presentation/controllers/auth.controller';
import { UserController } from '@presentation/controllers/user.controller';
import { MediaController } from '@presentation/controllers/media.controller';
import { PublicController } from '@presentation/controllers/public.controller';
import { CourseController } from '@presentation/controllers/course.controller';
import { PaymentController } from '@presentation/controllers/payment.controller';
import { LearningController } from '@presentation/controllers/learning.controller';
import { CertificateController } from '@presentation/controllers/certificate.controller';
import { AnalyticsController } from '@presentation/controllers/analytics.controller';

function buildRepositories() {
  if (env.dbDriver === 'postgres') {
    const prisma = getPrisma();
    return {
      userRepository: new PrismaUserRepository(prisma) as IUserRepository,
      authTokenRepository: new PrismaAuthTokenRepository(prisma) as IAuthTokenRepository,
      emailOutboxRepository: new PrismaEmailOutboxRepository(prisma) as IEmailOutboxRepository,
      mediaRepository: new PrismaMediaAssetRepository(prisma) as IMediaAssetRepository,
      programRepository: new PrismaProgramRepository(prisma) as IProgramRepository,
      moduleRepository: new PrismaModuleRepository(prisma) as IModuleRepository,
      lessonRepository: new PrismaLessonRepository(prisma) as ILessonRepository,
      contactLeadRepository: new PrismaContactLeadRepository(prisma) as IContactLeadRepository,
      purchaseRepository: new PrismaPurchaseRepository(prisma) as IPurchaseRepository,
      enrollmentRepository: new PrismaEnrollmentRepository(prisma) as IEnrollmentRepository,
      progressRepository: new PrismaLessonProgressRepository(prisma) as ILessonProgressRepository,
      webhookEventRepository: new PrismaWebhookEventRepository(prisma) as IWebhookEventRepository,
      certificateRepository: new PrismaCertificateRepository(prisma) as ICertificateRepository,
      analyticsRepository: new PrismaAnalyticsEventRepository(prisma) as IAnalyticsEventRepository,
    };
  }

  return {
    userRepository: new InMemoryUserRepository() as IUserRepository,
    authTokenRepository: new InMemoryAuthTokenRepository() as IAuthTokenRepository,
    emailOutboxRepository: new InMemoryEmailOutboxRepository() as IEmailOutboxRepository,
    mediaRepository: new InMemoryMediaAssetRepository() as IMediaAssetRepository,
    programRepository: new InMemoryProgramRepository() as IProgramRepository,
    moduleRepository: new InMemoryModuleRepository() as IModuleRepository,
    lessonRepository: new InMemoryLessonRepository() as ILessonRepository,
    contactLeadRepository: new InMemoryContactLeadRepository() as IContactLeadRepository,
    purchaseRepository: new InMemoryPurchaseRepository() as IPurchaseRepository,
    enrollmentRepository: new InMemoryEnrollmentRepository() as IEnrollmentRepository,
    progressRepository: new InMemoryLessonProgressRepository() as ILessonProgressRepository,
    webhookEventRepository: new InMemoryWebhookEventRepository() as IWebhookEventRepository,
    certificateRepository: new InMemoryCertificateRepository() as ICertificateRepository,
    analyticsRepository: new InMemoryAnalyticsEventRepository() as IAnalyticsEventRepository,
  };
}

function buildCacheService(): ICacheService {
  return env.cacheDriver === 'redis'
    ? new RedisCacheService(env.redisUrl)
    : new InMemoryCacheService();
}

function buildEmailSender(): IEmailSender {
  if (env.email.driver === 'smtp') {
    return new NodemailerSmtpSender(env.email.smtp);
  }
  if (env.email.driver === 'ses') {
    return new AwsSesEmailSender({
      region: env.storage.aws.region,
      accessKeyId: env.storage.aws.accessKeyId,
      secretAccessKey: env.storage.aws.secretAccessKey,
    });
  }
  return new NoopEmailSender();
}

const repos = buildRepositories();
export const { emailOutboxRepository, userRepository } = repos;
export const cacheService = buildCacheService();

const apiPublicBaseUrl = `http://localhost:${env.port}`;
export const localStorageService = new LocalStorageService(
  env.storage.localDir,
  env.jwtSecret,
  apiPublicBaseUrl,
  env.storage.rootFolder,
);

function buildStorageServices(): {
  storageService: IStorageService;
  mediaDeliveryService: IMediaDeliveryService;
} {
  if (env.storage.driver === 's3') {
    const s3 = new S3StorageService({
      region: env.storage.aws.region,
      bucket: env.storage.aws.s3Bucket,
      accessKeyId: env.storage.aws.accessKeyId,
      secretAccessKey: env.storage.aws.secretAccessKey,
      folder: env.storage.aws.folder,
    });
    const delivery = new CloudFrontMediaService({
      domain: env.storage.aws.cloudFrontDomain,
      keyPairId: env.storage.aws.cloudFrontKeyPairId,
      privateKey: env.storage.aws.cloudFrontPrivateKey,
    });
    return { storageService: s3, mediaDeliveryService: delivery };
  }

  if (env.storage.driver === 'cloudinary') {
    const cloud = new CloudinaryStorageService({
      cloudName: env.storage.cloudinary.cloudName,
      apiKey: env.storage.cloudinary.apiKey,
      apiSecret: env.storage.cloudinary.apiSecret,
      baseFolder: env.storage.cloudinary.folder,
    });
    const delivery = new CloudinaryMediaService(
      env.storage.cloudinary.cloudName,
      env.storage.cloudinary.apiKey,
      env.storage.cloudinary.apiSecret,
    );
    return { storageService: cloud, mediaDeliveryService: delivery };
  }

  return {
    storageService: localStorageService,
    mediaDeliveryService: new LocalMediaService(localStorageService, apiPublicBaseUrl),
  };
}

const { storageService, mediaDeliveryService } = buildStorageServices();

const hashService = new HashService();
const tokenService = new JwtTokenService({
  accessSecret: env.jwtSecret,
  refreshSecret: env.jwtRefreshSecret,
  accessExpiresIn: env.jwtAccessExpiresIn,
  refreshExpiresIn: env.jwtRefreshExpiresIn,
});
const sessionService = new RedisSessionService(cacheService, env.maxConcurrentSessions);

const emailRenderer = new EmailTemplateRenderer();
const emailSender = buildEmailSender();
const emailService = new OutboxEmailService(
  repos.emailOutboxRepository,
  emailRenderer,
  { name: env.email.defaultFromName, address: env.email.defaultFromAddress },
  env.email.maxAttempts,
);
export const emailOutboxWorker = new EmailOutboxWorker(
  repos.emailOutboxRepository,
  emailSender,
  env.email.workerPollMs,
  env.email.workerBatchSize,
);

const paymentGateway = new StripePaymentGateway(
  env.stripe.secretKey,
  env.stripe.webhookSecret,
);
const pdfService = new PdfkitService();

// Middlewares
export const authMiddleware = createAuthMiddleware(tokenService, sessionService);
export const optionalAuthMiddleware = createOptionalAuthMiddleware(tokenService, sessionService);
export const authRateLimitMiddleware = createRateLimitMiddleware({
  cacheService,
  windowSeconds: 60,
  maxRequests: 60,
  keyPrefix: 'auth',
});

// Auth Use Cases
const authTokenIssuer = new AuthTokenIssuer(
  repos.authTokenRepository,
  tokenService,
  sessionService,
);
const registerUserUseCase = new RegisterUserUseCase(
  repos.userRepository,
  repos.authTokenRepository,
  hashService,
  tokenService,
  emailService,
  env.appUrl,
);
const verifyEmailUseCase = new VerifyEmailUseCase(
  repos.userRepository,
  repos.authTokenRepository,
  tokenService,
);
const resendVerificationUseCase = new ResendVerificationUseCase(
  repos.userRepository,
  repos.authTokenRepository,
  tokenService,
  emailService,
  env.appUrl,
);
const loginUserUseCase = new LoginUserUseCase(
  repos.userRepository,
  hashService,
  authTokenIssuer,
  emailService,
);
const refreshTokenUseCase = new RefreshTokenUseCase(
  repos.userRepository,
  repos.authTokenRepository,
  tokenService,
  sessionService,
  authTokenIssuer,
);
const logoutUserUseCase = new LogoutUserUseCase(
  repos.authTokenRepository,
  tokenService,
  sessionService,
);
const forgotPasswordUseCase = new ForgotPasswordUseCase(
  repos.userRepository,
  repos.authTokenRepository,
  tokenService,
  emailService,
  env.appUrl,
);
const resetPasswordUseCase = new ResetPasswordUseCase(
  repos.userRepository,
  repos.authTokenRepository,
  hashService,
  tokenService,
  sessionService,
);

// User Use Cases
const createUserUseCase = new CreateUserUseCase(repos.userRepository, hashService, emailService);
const getUserByIdUseCase = new GetUserByIdUseCase(repos.userRepository);
const getAllUsersUseCase = new GetAllUsersUseCase(repos.userRepository);
const updateUserUseCase = new UpdateUserUseCase(repos.userRepository);
const deleteUserUseCase = new DeleteUserUseCase(repos.userRepository);
const getProfileUseCase = new GetProfileUseCase(repos.userRepository);
const updateProfileUseCase = new UpdateProfileUseCase(repos.userRepository);
const changePasswordUseCase = new ChangePasswordUseCase(
  repos.userRepository,
  repos.authTokenRepository,
  hashService,
  sessionService,
);
const toggleUserStatusUseCase = new ToggleUserStatusUseCase(
  repos.userRepository,
  repos.authTokenRepository,
  sessionService,
);

// Media Use Cases
const requestUploadSignatureUseCase = new RequestUploadSignatureUseCase(
  repos.mediaRepository,
  storageService,
  env.storage.maxUploadSizeBytes,
);
const confirmUploadUseCase = new ConfirmUploadUseCase(
  repos.mediaRepository,
  storageService,
  env.storage.maxUploadSizeBytes,
);
const listMediaAssetsUseCase = new ListMediaAssetsUseCase(repos.mediaRepository);
const deleteMediaAssetUseCase = new DeleteMediaAssetUseCase(repos.mediaRepository, storageService);
const cleanupOrphanMediaUseCase = new CleanupOrphanMediaUseCase(
  repos.mediaRepository,
  storageService,
);

// Public & Course Use Cases
const getPublicProgramsUseCase = new GetPublicProgramsUseCase(repos.programRepository);
const getPublicProgramBySlugUseCase = new GetPublicProgramBySlugUseCase(
  repos.programRepository,
  repos.moduleRepository,
  repos.lessonRepository,
);
const submitContactLeadUseCase = new SubmitContactLeadUseCase(repos.contactLeadRepository);
const listContactLeadsUseCase = new ListContactLeadsUseCase(repos.contactLeadRepository);

const createProgramUseCase = new CreateProgramUseCase(
  repos.programRepository,
  env.stripe.supportedCurrencies,
);
const updateProgramUseCase = new UpdateProgramUseCase(
  repos.programRepository,
  env.stripe.supportedCurrencies,
);
const deleteProgramUseCase = new DeleteProgramUseCase(repos.programRepository);
const listProgramsUseCase = new ListProgramsUseCase(repos.programRepository);
const getProgramCurriculumUseCase = new GetProgramCurriculumUseCase(
  repos.programRepository,
  repos.moduleRepository,
  repos.lessonRepository,
  repos.enrollmentRepository,
);

const createModuleUseCase = new CreateModuleUseCase(
  repos.programRepository,
  repos.moduleRepository,
);
const updateModuleUseCase = new UpdateModuleUseCase(repos.moduleRepository);
const deleteModuleUseCase = new DeleteModuleUseCase(repos.moduleRepository);

const createLessonUseCase = new CreateLessonUseCase(
  repos.moduleRepository,
  repos.lessonRepository,
  repos.mediaRepository,
);
const updateLessonUseCase = new UpdateLessonUseCase(
  repos.lessonRepository,
  repos.mediaRepository,
);
const deleteLessonUseCase = new DeleteLessonUseCase(repos.lessonRepository);
const attachLessonResourceUseCase = new AttachLessonResourceUseCase(
  repos.lessonRepository,
  repos.mediaRepository,
);
const deleteLessonResourceUseCase = new DeleteLessonResourceUseCase(repos.lessonRepository);
const getLessonPlaybackUseCase = new GetLessonPlaybackUseCase(
  repos.lessonRepository,
  repos.moduleRepository,
  repos.programRepository,
  repos.enrollmentRepository,
  repos.mediaRepository,
  mediaDeliveryService,
);

// Certificate Use Cases
const issueCertificateUseCase = new IssueCertificateUseCase(
  repos.certificateRepository,
  repos.enrollmentRepository,
  repos.programRepository,
  repos.moduleRepository,
  repos.lessonRepository,
  repos.progressRepository,
  repos.userRepository,
  repos.mediaRepository,
  pdfService,
  storageService,
  mediaDeliveryService,
  emailService,
  env.appUrl,
);
const getUserCertificatesUseCase = new GetUserCertificatesUseCase(repos.certificateRepository);
const downloadCertificateUseCase = new DownloadCertificateUseCase(
  repos.certificateRepository,
  repos.mediaRepository,
  mediaDeliveryService,
);
const verifyCertificateUseCase = new VerifyCertificateUseCase(
  repos.certificateRepository,
  repos.userRepository,
  repos.programRepository,
);
const adminListCertificatesUseCase = new AdminListCertificatesUseCase(repos.certificateRepository);

// Payment & Learning Use Cases
const createCheckoutSessionUseCase = new CreateCheckoutSessionUseCase(
  repos.userRepository,
  repos.programRepository,
  repos.purchaseRepository,
  repos.enrollmentRepository,
  paymentGateway,
  env.stripe.supportedCurrencies,
);
const handleStripeWebhookUseCase = new HandleStripeWebhookUseCase(
  paymentGateway,
  repos.webhookEventRepository,
  repos.purchaseRepository,
  repos.enrollmentRepository,
  repos.userRepository,
  repos.programRepository,
  repos.mediaRepository,
  pdfService,
  storageService,
  emailService,
);
const getUserPurchasesUseCase = new GetUserPurchasesUseCase(repos.purchaseRepository);
const adminListPurchasesUseCase = new AdminListPurchasesUseCase(repos.purchaseRepository);
const adminRefundPurchaseUseCase = new AdminRefundPurchaseUseCase(
  repos.purchaseRepository,
  repos.enrollmentRepository,
  paymentGateway,
);
const adminManageEnrollmentUseCase = new AdminManageEnrollmentUseCase(
  repos.userRepository,
  repos.programRepository,
  repos.enrollmentRepository,
);

const updateLessonProgressUseCase = new UpdateLessonProgressUseCase(
  repos.lessonRepository,
  repos.moduleRepository,
  repos.programRepository,
  repos.enrollmentRepository,
  repos.progressRepository,
  issueCertificateUseCase,
);
const getProgramProgressUseCase = new GetProgramProgressUseCase(
  repos.programRepository,
  repos.moduleRepository,
  repos.lessonRepository,
  repos.progressRepository,
  repos.enrollmentRepository,
);
const getUserDashboardUseCase = new GetUserDashboardUseCase(
  repos.enrollmentRepository,
  repos.programRepository,
  repos.moduleRepository,
  repos.lessonRepository,
  repos.progressRepository,
  repos.certificateRepository,
);

// Analytics Use Cases
const trackAnalyticsEventUseCase = new TrackAnalyticsEventUseCase(repos.analyticsRepository);
const getAdminAnalyticsOverviewUseCase = new GetAdminAnalyticsOverviewUseCase(
  repos.userRepository,
  repos.enrollmentRepository,
  repos.purchaseRepository,
  repos.certificateRepository,
  repos.analyticsRepository,
);

// Exported Controllers
export const authController = new AuthController(
  registerUserUseCase,
  verifyEmailUseCase,
  resendVerificationUseCase,
  loginUserUseCase,
  refreshTokenUseCase,
  logoutUserUseCase,
  forgotPasswordUseCase,
  resetPasswordUseCase,
);

export const userController = new UserController(
  createUserUseCase,
  getUserByIdUseCase,
  getAllUsersUseCase,
  updateUserUseCase,
  deleteUserUseCase,
  getProfileUseCase,
  updateProfileUseCase,
  changePasswordUseCase,
  toggleUserStatusUseCase,
);

export const mediaController = new MediaController(
  requestUploadSignatureUseCase,
  confirmUploadUseCase,
  listMediaAssetsUseCase,
  deleteMediaAssetUseCase,
  cleanupOrphanMediaUseCase,
);

export const publicController = new PublicController(
  getPublicProgramsUseCase,
  getPublicProgramBySlugUseCase,
  submitContactLeadUseCase,
  listContactLeadsUseCase,
);

export const courseController = new CourseController(
  createProgramUseCase,
  updateProgramUseCase,
  deleteProgramUseCase,
  listProgramsUseCase,
  getProgramCurriculumUseCase,
  createModuleUseCase,
  updateModuleUseCase,
  deleteModuleUseCase,
  createLessonUseCase,
  updateLessonUseCase,
  deleteLessonUseCase,
  attachLessonResourceUseCase,
  deleteLessonResourceUseCase,
  getLessonPlaybackUseCase,
);

export const paymentController = new PaymentController(
  createCheckoutSessionUseCase,
  handleStripeWebhookUseCase,
  getUserPurchasesUseCase,
  adminListPurchasesUseCase,
  adminRefundPurchaseUseCase,
  adminManageEnrollmentUseCase,
  repos.userRepository,
  repos.enrollmentRepository,
);

export const learningController = new LearningController(
  getUserDashboardUseCase,
  updateLessonProgressUseCase,
  getProgramProgressUseCase,
);

export const certificateController = new CertificateController(
  getUserCertificatesUseCase,
  downloadCertificateUseCase,
  verifyCertificateUseCase,
  adminListCertificatesUseCase,
  issueCertificateUseCase,
);

export const analyticsController = new AnalyticsController(
  trackAnalyticsEventUseCase,
  getAdminAnalyticsOverviewUseCase,
);
