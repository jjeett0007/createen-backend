import { InMemoryUserRepository } from '@infrastructure/database/in-memory/InMemoryUserRepository';
import { InMemoryAuthTokenRepository } from '@infrastructure/database/in-memory/InMemoryAuthTokenRepository';
import { InMemoryEmailOutboxRepository } from '@infrastructure/database/in-memory/InMemoryEmailOutboxRepository';
import { InMemoryCacheService } from '@infrastructure/cache/InMemoryCacheService';
import { HashService } from '@infrastructure/services/HashService';
import { JwtTokenService } from '@infrastructure/auth/JwtTokenService';
import { RedisSessionService } from '@infrastructure/auth/RedisSessionService';
import { EmailTemplateRenderer } from '@infrastructure/email/EmailTemplateRenderer';
import { OutboxEmailService } from '@infrastructure/email/OutboxEmailService';
import { AuthTokenIssuer } from '@application/use-cases/auth/AuthTokenIssuer';
import { RegisterUserUseCase } from '@application/use-cases/auth/RegisterUser.usecase';
import { VerifyEmailUseCase } from '@application/use-cases/auth/VerifyEmail.usecase';
import { ResendVerificationUseCase } from '@application/use-cases/auth/ResendVerification.usecase';
import { LoginUserUseCase } from '@application/use-cases/auth/LoginUser.usecase';
import { RefreshTokenUseCase } from '@application/use-cases/auth/RefreshToken.usecase';
import { LogoutUserUseCase } from '@application/use-cases/auth/LogoutUser.usecase';
import { ForgotPasswordUseCase } from '@application/use-cases/auth/ForgotPassword.usecase';
import { ResetPasswordUseCase } from '@application/use-cases/auth/ResetPassword.usecase';
import { GetProfileUseCase } from '@application/use-cases/user/GetProfile.usecase';
import { UpdateProfileUseCase } from '@application/use-cases/user/UpdateProfile.usecase';
import { ChangePasswordUseCase } from '@application/use-cases/user/ChangePassword.usecase';
import { ToggleUserStatusUseCase } from '@application/use-cases/user/ToggleUserStatus.usecase';
import { GetUserByIdUseCase } from '@application/use-cases/user/GetUserById.usecase';
import { GetAllUsersUseCase } from '@application/use-cases/user/GetAllUsers.usecase';
import { UpdateUserUseCase } from '@application/use-cases/user/UpdateUser.usecase';
import { DeleteUserUseCase } from '@application/use-cases/user/DeleteUser.usecase';
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
  ValidationError,
} from '@domain/errors/DomainError';

describe('Auth & User Use Cases + JwtTokenService + HashService', () => {
  function setup() {
    const userRepo = new InMemoryUserRepository();
    const tokenRepo = new InMemoryAuthTokenRepository();
    const outboxRepo = new InMemoryEmailOutboxRepository();
    const cache = new InMemoryCacheService();
    const hashService = new HashService();
    const tokenService = new JwtTokenService({
      accessSecret: 'access-secret',
      refreshSecret: 'refresh-secret',
      accessExpiresIn: '15m',
      refreshExpiresIn: '7d',
    });
    const sessionService = new RedisSessionService(cache, 2);
    const emailService = new OutboxEmailService(
      outboxRepo,
      new EmailTemplateRenderer(),
      { name: 'Createen', address: 'no-reply@createen.test' },
    );
    const issuer = new AuthTokenIssuer(tokenRepo, tokenService, sessionService);
    const appUrl = 'https://app.createen.test';

    return {
      userRepo,
      tokenRepo,
      outboxRepo,
      hashService,
      tokenService,
      sessionService,
      emailService,
      issuer,
      register: new RegisterUserUseCase(
        userRepo,
        tokenRepo,
        hashService,
        tokenService,
        emailService,
        appUrl,
      ),
      verifyEmail: new VerifyEmailUseCase(userRepo, tokenRepo, tokenService),
      resendVerification: new ResendVerificationUseCase(
        userRepo,
        tokenRepo,
        tokenService,
        emailService,
        appUrl,
      ),
      login: new LoginUserUseCase(userRepo, hashService, issuer, emailService),
      refresh: new RefreshTokenUseCase(
        userRepo,
        tokenRepo,
        tokenService,
        sessionService,
        issuer,
      ),
      logout: new LogoutUserUseCase(tokenRepo, tokenService, sessionService),
      forgotPassword: new ForgotPasswordUseCase(
        userRepo,
        tokenRepo,
        tokenService,
        emailService,
        appUrl,
      ),
      resetPassword: new ResetPasswordUseCase(
        userRepo,
        tokenRepo,
        hashService,
        tokenService,
        sessionService,
      ),
      getProfile: new GetProfileUseCase(userRepo),
      updateProfile: new UpdateProfileUseCase(userRepo),
      changePassword: new ChangePasswordUseCase(userRepo, tokenRepo, hashService, sessionService),
      toggleStatus: new ToggleUserStatusUseCase(userRepo, tokenRepo, sessionService),
      getUserById: new GetUserByIdUseCase(userRepo),
      getAllUsers: new GetAllUsersUseCase(userRepo),
      updateUser: new UpdateUserUseCase(userRepo),
      deleteUser: new DeleteUserUseCase(userRepo),
    };
  }

  it('covers registration, resend, email verification, login, refresh rotation, and logout', async () => {
    const ctx = setup();
    const { user } = await ctx.register.execute({
      name: 'Ada',
      email: 'ADA@Example.com',
      password: 'Password123!',
    });
    expect(user.email).toBe('ada@example.com');
    expect(user.role).toBe('member');

    await expect(
      ctx.register.execute({
        name: 'Ada 2',
        email: 'ada@example.com',
        password: 'Password123!',
      }),
    ).rejects.toBeInstanceOf(ConflictError);

    // Resend verification revokes previous token and queues a new link
    await ctx.resendVerification.execute({ email: 'ada@example.com' });
    const batch = await ctx.outboxRepo.findPendingBatch(10);
    const verifyMessages = batch.filter((m) => m.template === 'email_verification');
    expect(verifyMessages).toHaveLength(2);

    const oldToken = new URL(String(verifyMessages[0].payloadJson.verificationUrl)).searchParams.get('token')!;
    const newToken = new URL(String(verifyMessages[1].payloadJson.verificationUrl)).searchParams.get('token')!;

    await expect(ctx.verifyEmail.execute({ token: oldToken })).rejects.toBeInstanceOf(ValidationError);
    expect(await ctx.verifyEmail.execute({ token: newToken })).toEqual({ verified: true });

    // Login, wrong password, refresh rotation, and logout
    await expect(
      ctx.login.execute({ email: 'ada@example.com', password: 'wrong' }),
    ).rejects.toBeInstanceOf(UnauthorizedError);

    const loggedIn = await ctx.login.execute({
      email: 'ada@example.com',
      password: 'Password123!',
      ipAddress: '127.0.0.1',
    });

    const refreshed = await ctx.refresh.execute({ refreshToken: loggedIn.tokens.refreshToken });
    expect(refreshed.tokens.accessToken).toBeTruthy();

    // Consumed refresh token cannot be reused
    await expect(
      ctx.refresh.execute({ refreshToken: loggedIn.tokens.refreshToken }),
    ).rejects.toBeInstanceOf(UnauthorizedError);

    await ctx.logout.execute({
      userId: user.id,
      sessionId: refreshed.tokens.sessionId,
      refreshToken: refreshed.tokens.refreshToken,
    });
    expect(await ctx.sessionService.isSessionActive(user.id, refreshed.tokens.sessionId)).toBe(
      false,
    );
  });

  it('covers forgot/reset password, profile updates, password change, status toggle, and user CRUD', async () => {
    const ctx = setup();
    const { user } = await ctx.register.execute({
      name: 'User Two',
      email: 'two@example.com',
      password: 'Password123!',
    });

    await ctx.forgotPassword.execute({ email: 'missing@example.com' }); // silent
    await ctx.forgotPassword.execute({ email: 'two@example.com' });
    const emails = await ctx.outboxRepo.findPendingBatch(20);
    const resetMsg = emails.find((e) => e.template === 'password_reset')!;
    const resetTok = new URL(String(resetMsg.payloadJson.resetUrl)).searchParams.get('token')!;

    await expect(
      ctx.resetPassword.execute({ token: 'invalid-tok', newPassword: 'NewPassword123!' }),
    ).rejects.toBeInstanceOf(ValidationError);

    await ctx.resetPassword.execute({ token: resetTok, newPassword: 'NewPassword123!' });

    // Profile get/update/change password
    expect((await ctx.getProfile.execute(user.id)).id).toBe(user.id);
    const renamed = await ctx.updateProfile.execute(user.id, { name: 'User Two Updated' });
    expect(renamed.name).toBe('User Two Updated');

    await expect(
      ctx.changePassword.execute(user.id, {
        currentPassword: 'wrong',
        newPassword: 'Password789!',
      }),
    ).rejects.toBeInstanceOf(UnauthorizedError);

    await ctx.changePassword.execute(user.id, {
      currentPassword: 'NewPassword123!',
      newPassword: 'Password789!',
    });

    // Deactivating user blocks login
    await ctx.toggleStatus.execute(user.id, false);
    await expect(
      ctx.login.execute({ email: 'two@example.com', password: 'Password789!' }),
    ).rejects.toBeInstanceOf(ForbiddenError);

    // Admin user read/update/delete
    expect((await ctx.getUserById.execute(user.id)).id).toBe(user.id);
    expect(await ctx.getAllUsers.execute('createen')).toHaveLength(1);
    const promoted = await ctx.updateUser.execute(user.id, { role: 'admin' });
    expect(promoted.role).toBe('admin');

    await ctx.deleteUser.execute(user.id);
    await expect(ctx.getUserById.execute(user.id)).rejects.toBeInstanceOf(NotFoundError);
    await expect(ctx.deleteUser.execute(user.id)).rejects.toBeInstanceOf(NotFoundError);
  });

  it('JwtTokenService rejects tampered tokens and HashService compares correctly', async () => {
    const tokenService = new JwtTokenService({
      accessSecret: 's1',
      refreshSecret: 's2',
      accessExpiresIn: '5m',
      refreshExpiresIn: '1h',
    });
    expect(() => tokenService.verifyAccessToken('bad.token.here')).toThrow(UnauthorizedError);
    expect(() => tokenService.verifyRefreshToken('bad.token.here')).toThrow(UnauthorizedError);

    const hashService = new HashService();
    const h = await hashService.hash('my-pass');
    expect(await hashService.compare('my-pass', h)).toBe(true);
    expect(await hashService.compare('wrong', h)).toBe(false);
  });
});
