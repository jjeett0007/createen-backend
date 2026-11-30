import { Request, Response } from 'express';
import { EmailTemplateRenderer } from '@infrastructure/email/EmailTemplateRenderer';
import { OutboxEmailService } from '@infrastructure/email/OutboxEmailService';
import { NodemailerSmtpSender } from '@infrastructure/email/NodemailerSmtpSender';
import { AwsSesEmailSender } from '@infrastructure/email/AwsSesEmailSender';
import { NoopEmailSender } from '@infrastructure/email/NoopEmailSender';
import { InMemoryEmailOutboxRepository } from '@infrastructure/database/in-memory/InMemoryEmailOutboxRepository';
import { InMemoryCacheService } from '@infrastructure/cache/InMemoryCacheService';
import { PdfkitService } from '@infrastructure/pdf/PdfkitService';
import { JwtTokenService } from '@infrastructure/auth/JwtTokenService';
import { RedisSessionService } from '@infrastructure/auth/RedisSessionService';
import { errorMiddleware } from '@presentation/middlewares/error.middleware';
import { notFoundMiddleware } from '@presentation/middlewares/notFound.middleware';
import {
  createAuthMiddleware,
  createOptionalAuthMiddleware,
  requireRole,
} from '@presentation/middlewares/auth.middleware';
import { createRateLimitMiddleware } from '@presentation/middlewares/rateLimit.middleware';
import { ForbiddenError, NotFoundError, UnauthorizedError } from '@domain/errors/DomainError';

describe('Email Templates, Senders, PdfkitService & Middlewares', () => {
  it('renders and escapes HTML across all 9 transactional email templates and enqueues via OutboxEmailService', async () => {
    const renderer = new EmailTemplateRenderer();
    expect(renderer.welcome('<script>Jet</script>').html).toContain('&lt;script&gt;Jet&lt;/script&gt;');

    const repo = new InMemoryEmailOutboxRepository();
    const service = new OutboxEmailService(repo, renderer, {
      name: 'Createen',
      address: 'default@createen.test',
    });

    const customFrom = { name: 'Billing', address: 'billing@createen.test' };
    await service.sendWelcomeEmail('u@t.com', 'User', customFrom);
    await service.sendVerificationEmail({ to: 'u@t.com', name: 'User', verificationUrl: 'https://x/v' });
    await service.sendLoginNotification({ to: 'u@t.com', name: 'User', loginAt: new Date(), ipAddress: '1.1.1.1' });
    await service.sendPasswordResetEmail({ to: 'u@t.com', name: 'User', resetUrl: 'https://x/r' });
    await service.sendPurchaseReceiptEmail({ to: 'u@t.com', name: 'User', programTitle: 'P', amountFormatted: '$10', receiptId: 'r1' });
    await service.sendCourseCompletionEmail({ to: 'u@t.com', name: 'User', programTitle: 'P' });
    await service.sendCertificateEmail({ to: 'u@t.com', name: 'User', programTitle: 'P', verificationCode: 'C1', downloadUrl: 'https://x/d' });
    await service.sendCourseUpdateNotification({ to: 'u@t.com', name: 'User', programTitle: 'P', summary: 'New lesson' });
    await service.sendNewCourseAlert({ to: 'u@t.com', name: 'User', programTitle: 'P2', programUrl: 'https://x/p2' });

    expect(await repo.countPending()).toBe(9);
    const batch = await repo.findPendingBatch(10);
    expect(batch[0].fromAddress).toBe('billing@createen.test');

    // Sender credential checks
    const unconfiguredSmtp = new NodemailerSmtpSender({
      host: '',
      port: 587,
      secure: false,
      username: '',
      password: '',
    });
    expect(unconfiguredSmtp.isConfigured()).toBe(false);
    await expect(
      unconfiguredSmtp.sendMail({
        from: { address: 'a@b.com' },
        to: 'c@d.com',
        subject: 's',
        html: 'h',
        text: 't',
      }),
    ).rejects.toThrow('SMTP credentials are not configured');

    const unconfiguredSes = new AwsSesEmailSender({
      region: 'eu-west-1',
      accessKeyId: '',
      secretAccessKey: '',
    });
    expect(unconfiguredSes.isConfigured()).toBe(false);

    const noop = new NoopEmailSender();
    expect(noop.isConfigured()).toBe(true);
    await noop.sendMail({
      from: { address: 'a@b.com' },
      to: 'c@d.com',
      subject: 's',
      html: 'h',
      text: 't',
    });
  });

  it('PdfkitService generates valid receipt and certificate PDFs', async () => {
    const pdf = new PdfkitService();
    const receipt = await pdf.generateReceiptPdf({
      receiptId: 'rcpt-1',
      customerName: 'Jet',
      customerEmail: 'jet@test.com',
      programTitle: 'Flagship',
      amountFormatted: 'USD 100.00',
      currency: 'USD',
      paidAt: new Date(),
      provider: 'stripe',
    });
    const cert = await pdf.generateCertificatePdf({
      recipientName: 'Jet',
      programTitle: 'Flagship',
      verificationCode: 'CRT-ABC',
      issuedAt: new Date(),
      verificationUrl: 'https://createen.test/verify/CRT-ABC',
    });

    expect(receipt.subarray(0, 5).toString()).toBe('%PDF-');
    expect(cert.subarray(0, 5).toString()).toBe('%PDF-');
  });

  it('error, notFound, auth, optionalAuth, requireRole, and rateLimit middlewares behave properly', async () => {
    const json = jest.fn();
    const status = jest.fn().mockReturnValue({ json });
    const setHeader = jest.fn();
    const res = { status, setHeader } as unknown as Response;

    notFoundMiddleware({ method: 'GET', originalUrl: '/missing' } as Request, res);
    expect(status).toHaveBeenCalledWith(404);

    errorMiddleware(new NotFoundError('User', '1'), {} as Request, res, jest.fn());
    expect(status).toHaveBeenCalledWith(404);

    errorMiddleware(new Error('Boom'), {} as Request, res, jest.fn());
    expect(status).toHaveBeenCalledWith(500);

    // Rate limiter
    const cache = new InMemoryCacheService();
    const limiter = createRateLimitMiddleware({
      cacheService: cache,
      windowSeconds: 60,
      maxRequests: 1,
      keyPrefix: 'test',
    });
    const next1 = jest.fn();
    const next2 = jest.fn();
    await limiter({ ip: '10.0.0.1' } as Request, res, next1);
    expect(next1).toHaveBeenCalledWith();
    await limiter({ ip: '10.0.0.1' } as Request, res, next2);
    expect(next2).not.toHaveBeenCalled();
    expect(status).toHaveBeenCalledWith(429);
    expect(setHeader).toHaveBeenCalledWith('Retry-After', '60');

    // Auth middlewares & requireRole
    const tokens = new JwtTokenService({
      accessSecret: 'a',
      refreshSecret: 'r',
      accessExpiresIn: '5m',
      refreshExpiresIn: '1h',
    });
    const sessions = new RedisSessionService(cache, 2);
    await sessions.registerSession('u1', 's1', 300);
    const jwt = tokens.signAccessToken({
      sub: 'u1',
      tenantId: 'createen',
      role: 'member',
      sessionId: 's1',
    });

    const authMw = createAuthMiddleware(tokens, sessions);
    const optMw = createOptionalAuthMiddleware(tokens, sessions);

    await new Promise<void>((resolve) => {
      const req = { headers: {} } as Request;
      authMw(req, res, (err) => {
        expect(err).toBeInstanceOf(UnauthorizedError);
        resolve();
      });
    });

    await new Promise<void>((resolve) => {
      const req = { headers: { authorization: `Bearer ${jwt}` } } as Request;
      authMw(req, res, (err) => {
        expect(err).toBeUndefined();
        expect(req.auth?.userId).toBe('u1');
        resolve();
      });
    });

    await new Promise<void>((resolve) => {
      const req = { headers: {} } as Request;
      optMw(req, res, (err) => {
        expect(err).toBeUndefined();
        expect(req.auth).toBeUndefined();
        resolve();
      });
    });

    expect(() =>
      requireRole('admin')({ auth: { userId: 'u1', tenantId: 'createen', role: 'member' } } as Request, res, jest.fn()),
    ).toThrow(ForbiddenError);
  });
});
