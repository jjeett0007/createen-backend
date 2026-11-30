import { API_PREFIX } from '@infrastructure/config/constants';

export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Createen Digital Learning Platform MVP API',
    version: '1.0.0',
    description:
      'Clean Architecture REST API for Createen MVP covering public website, auth, learner dashboard, media upload/playback, Stripe payments, certificates, analytics, and admin management.',
  },
  servers: [{ url: API_PREFIX }],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
  },
  paths: {
    '/health': { get: { summary: 'Liveness probe', tags: ['System'], responses: { 200: { description: 'OK' } } } },
    '/ready': { get: { summary: 'Readiness probe (DB & Cache)', tags: ['System'], responses: { 200: { description: 'Ready' }, 503: { description: 'Degraded' } } } },

    '/public/programs': { get: { summary: 'List published programs', tags: ['Public'], responses: { 200: { description: 'Published programs' } } } },
    '/public/programs/{slug}': { get: { summary: 'Get published program & curriculum outline by slug', tags: ['Public'], responses: { 200: { description: 'Program detail' }, 404: { description: 'Not found' } } } },
    '/public/contact': { post: { summary: 'Submit contact inquiry', tags: ['Public'], responses: { 201: { description: 'Submitted' } } } },
    '/public/newsletter': { post: { summary: 'Subscribe to email capture', tags: ['Public'], responses: { 201: { description: 'Subscribed' } } } },

    '/auth/register': { post: { summary: 'Register learner account', tags: ['Auth'], responses: { 201: { description: 'Registered' } } } },
    '/auth/verify-email': { post: { summary: 'Verify email with token', tags: ['Auth'], responses: { 200: { description: 'Verified' } } } },
    '/auth/resend-verification': { post: { summary: 'Resend email verification link', tags: ['Auth'], responses: { 200: { description: 'Queued' } } } },
    '/auth/login': { post: { summary: 'Login and obtain JWT + refresh token', tags: ['Auth'], responses: { 200: { description: 'Authenticated' } } } },
    '/auth/refresh': { post: { summary: 'Rotate refresh token', tags: ['Auth'], responses: { 200: { description: 'Refreshed' } } } },
    '/auth/logout': { post: { summary: 'Logout and revoke active session', tags: ['Auth'], security: [{ bearerAuth: [] }], responses: { 204: { description: 'Logged out' } } } },
    '/auth/forgot-password': { post: { summary: 'Request password reset email', tags: ['Auth'], responses: { 200: { description: 'Queued' } } } },
    '/auth/reset-password': { post: { summary: 'Reset password with token', tags: ['Auth'], responses: { 200: { description: 'Reset' } } } },

    '/users/me': {
      get: { summary: 'Get authenticated user profile', tags: ['Profile'], security: [{ bearerAuth: [] }], responses: { 200: { description: 'Profile' } } },
      patch: { summary: 'Update authenticated user profile', tags: ['Profile'], security: [{ bearerAuth: [] }], responses: { 200: { description: 'Updated' } } },
    },
    '/users/me/password': { patch: { summary: 'Change authenticated user password', tags: ['Profile'], security: [{ bearerAuth: [] }], responses: { 200: { description: 'Changed' } } } },

    '/dashboard': { get: { summary: 'Learner dashboard (enrolled, progress, resume, completed, certificates)', tags: ['Learning'], security: [{ bearerAuth: [] }], responses: { 200: { description: 'Dashboard data' } } } },
    '/programs': { get: { summary: 'List published programs (authenticated)', tags: ['Learning'], security: [{ bearerAuth: [] }], responses: { 200: { description: 'Programs' } } } },
    '/programs/{id}': { get: { summary: 'Get program curriculum & enrollment status', tags: ['Learning'], security: [{ bearerAuth: [] }], responses: { 200: { description: 'Curriculum' } } } },
    '/programs/{id}/progress': { get: { summary: 'Get lesson-by-lesson program progress & resume pointer', tags: ['Learning'], security: [{ bearerAuth: [] }], responses: { 200: { description: 'Progress' } } } },
    '/lessons/{id}/playback': { get: { summary: 'Get signed video playback & resource download URLs', tags: ['Learning'], security: [{ bearerAuth: [] }], responses: { 200: { description: 'Playback URLs' }, 403: { description: 'Enrollment required' } } } },
    '/lessons/{id}/progress': { patch: { summary: 'Update lesson watch position / completion', tags: ['Learning'], security: [{ bearerAuth: [] }], responses: { 200: { description: 'Updated progress' } } } },

    '/payments/checkout': { post: { summary: 'Create Stripe checkout session', tags: ['Payments'], security: [{ bearerAuth: [] }], responses: { 201: { description: 'Checkout session created' } } } },
    '/payments/history': { get: { summary: 'Get authenticated learner purchase history', tags: ['Payments'], security: [{ bearerAuth: [] }], responses: { 200: { description: 'Purchase history' } } } },
    '/webhooks/stripe': { post: { summary: 'Stripe webhook endpoint (raw body signature verified)', tags: ['Webhooks'], responses: { 200: { description: 'Processed' } } } },

    '/certificates': { get: { summary: 'List authenticated learner certificates', tags: ['Certificates'], security: [{ bearerAuth: [] }], responses: { 200: { description: 'Certificates' } } } },
    '/certificates/{id}/download': { get: { summary: 'Get signed PDF download URL for certificate', tags: ['Certificates'], security: [{ bearerAuth: [] }], responses: { 200: { description: 'Signed URL' } } } },
    '/certificates/verify/{code}': { get: { summary: 'Publicly verify certificate code', tags: ['Certificates'], responses: { 200: { description: 'Certificate metadata' }, 404: { description: 'Invalid code' } } } },

    '/analytics/events': { post: { summary: 'Track page/content analytics event', tags: ['Analytics'], responses: { 201: { description: 'Recorded' } } } },

    '/admin/users': {
      get: { summary: 'Admin: list users', tags: ['Admin Users'], security: [{ bearerAuth: [] }], responses: { 200: { description: 'Users' } } },
      post: { summary: 'Admin: create user', tags: ['Admin Users'], security: [{ bearerAuth: [] }], responses: { 201: { description: 'Created' } } },
    },
    '/admin/users/{id}': {
      get: { summary: 'Admin: get user', tags: ['Admin Users'], security: [{ bearerAuth: [] }], responses: { 200: { description: 'User' } } },
      patch: { summary: 'Admin: update user', tags: ['Admin Users'], security: [{ bearerAuth: [] }], responses: { 200: { description: 'Updated' } } },
      delete: { summary: 'Admin: delete user', tags: ['Admin Users'], security: [{ bearerAuth: [] }], responses: { 204: { description: 'Deleted' } } },
    },
    '/admin/users/{id}/status': { patch: { summary: 'Admin: activate/deactivate user', tags: ['Admin Users'], security: [{ bearerAuth: [] }], responses: { 200: { description: 'Updated' } } } },

    '/admin/media/upload-signature': { post: { summary: 'Admin: request S3/Cloudinary/Local upload signature', tags: ['Admin Media'], security: [{ bearerAuth: [] }], responses: { 201: { description: 'Signed upload payload' } } } },
    '/admin/media/{id}/confirm': { post: { summary: 'Admin: verify and confirm uploaded asset', tags: ['Admin Media'], security: [{ bearerAuth: [] }], responses: { 200: { description: 'Confirmed' } } } },
    '/admin/media': { get: { summary: 'Admin: list media assets', tags: ['Admin Media'], security: [{ bearerAuth: [] }], responses: { 200: { description: 'Assets' } } } },
    '/admin/media/cleanup-orphans': { post: { summary: 'Admin: clean up stale unconfirmed uploads', tags: ['Admin Media'], security: [{ bearerAuth: [] }], responses: { 200: { description: 'Cleaned' } } } },
    '/admin/media/{id}': { delete: { summary: 'Admin: delete media asset from storage & DB', tags: ['Admin Media'], security: [{ bearerAuth: [] }], responses: { 204: { description: 'Deleted' } } } },

    '/admin/programs': {
      get: { summary: 'Admin: list all programs', tags: ['Admin Courses'], security: [{ bearerAuth: [] }], responses: { 200: { description: 'Programs' } } },
      post: { summary: 'Admin: create program', tags: ['Admin Courses'], security: [{ bearerAuth: [] }], responses: { 201: { description: 'Created' } } },
    },
    '/admin/programs/{id}': {
      get: { summary: 'Admin: get program with full curriculum', tags: ['Admin Courses'], security: [{ bearerAuth: [] }], responses: { 200: { description: 'Curriculum' } } },
      patch: { summary: 'Admin: update program', tags: ['Admin Courses'], security: [{ bearerAuth: [] }], responses: { 200: { description: 'Updated' } } },
      delete: { summary: 'Admin: delete program', tags: ['Admin Courses'], security: [{ bearerAuth: [] }], responses: { 204: { description: 'Deleted' } } },
    },
    '/admin/programs/{programId}/modules': { post: { summary: 'Admin: create module', tags: ['Admin Courses'], security: [{ bearerAuth: [] }], responses: { 201: { description: 'Created' } } } },
    '/admin/modules/{id}': {
      patch: { summary: 'Admin: update module', tags: ['Admin Courses'], security: [{ bearerAuth: [] }], responses: { 200: { description: 'Updated' } } },
      delete: { summary: 'Admin: delete module', tags: ['Admin Courses'], security: [{ bearerAuth: [] }], responses: { 204: { description: 'Deleted' } } },
    },
    '/admin/modules/{moduleId}/lessons': { post: { summary: 'Admin: create lesson', tags: ['Admin Courses'], security: [{ bearerAuth: [] }], responses: { 201: { description: 'Created' } } } },
    '/admin/lessons/{id}': {
      patch: { summary: 'Admin: update lesson', tags: ['Admin Courses'], security: [{ bearerAuth: [] }], responses: { 200: { description: 'Updated' } } },
      delete: { summary: 'Admin: delete lesson', tags: ['Admin Courses'], security: [{ bearerAuth: [] }], responses: { 204: { description: 'Deleted' } } },
    },
    '/admin/lessons/{lessonId}/resources': { post: { summary: 'Admin: attach downloadable resource to lesson', tags: ['Admin Courses'], security: [{ bearerAuth: [] }], responses: { 201: { description: 'Attached' } } } },
    '/admin/resources/{resourceId}': { delete: { summary: 'Admin: detach resource from lesson', tags: ['Admin Courses'], security: [{ bearerAuth: [] }], responses: { 204: { description: 'Deleted' } } } },

    '/admin/purchases': { get: { summary: 'Admin: list purchases', tags: ['Admin Operations'], security: [{ bearerAuth: [] }], responses: { 200: { description: 'Purchases' } } } },
    '/admin/purchases/{id}/refund': { post: { summary: 'Admin: refund purchase via Stripe & revoke access', tags: ['Admin Operations'], security: [{ bearerAuth: [] }], responses: { 200: { description: 'Refunded' } } } },
    '/admin/enrollments': {
      get: { summary: 'Admin: list enrollments', tags: ['Admin Operations'], security: [{ bearerAuth: [] }], responses: { 200: { description: 'Enrollments' } } },
      post: { summary: 'Admin: grant/update/revoke program access', tags: ['Admin Operations'], security: [{ bearerAuth: [] }], responses: { 200: { description: 'Updated' } } },
    },
    '/admin/certificates': { get: { summary: 'Admin: list issued certificates', tags: ['Admin Operations'], security: [{ bearerAuth: [] }], responses: { 200: { description: 'Certificates' } } } },
    '/admin/certificates/issue': { post: { summary: 'Admin: manually issue certificate', tags: ['Admin Operations'], security: [{ bearerAuth: [] }], responses: { 201: { description: 'Issued' } } } },
    '/admin/analytics/overview': { get: { summary: 'Admin: platform analytics overview', tags: ['Admin Operations'], security: [{ bearerAuth: [] }], responses: { 200: { description: 'Analytics' } } } },
    '/admin/leads': { get: { summary: 'Admin: list contact & newsletter leads', tags: ['Admin Operations'], security: [{ bearerAuth: [] }], responses: { 200: { description: 'Leads' } } } },
    '/admin/email-outbox/pending-count': { get: { summary: 'Admin: count pending outbox emails', tags: ['Admin Operations'], security: [{ bearerAuth: [] }], responses: { 200: { description: 'Pending count' } } } },
  },
};
