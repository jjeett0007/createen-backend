import { IUserRepository } from '@domain/repositories/IUserRepository';
import { IAuthTokenRepository } from '@domain/repositories/IAuthTokenRepository';
import { IHashService } from '@application/interfaces/IHashService';
import { ITokenService } from '@application/interfaces/ITokenService';
import { ISessionService } from '@application/interfaces/ISessionService';
import { NotFoundError, ValidationError } from '@domain/errors/DomainError';
import { ResetPasswordDTO } from '@application/dtos/Auth.dto';

export class ResetPasswordUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly authTokenRepository: IAuthTokenRepository,
    private readonly hashService: IHashService,
    private readonly tokenService: ITokenService,
    private readonly sessionService: ISessionService,
  ) {}

  async execute(input: ResetPasswordDTO): Promise<{ reset: boolean }> {
    const hash = this.tokenService.hashOpaqueToken(input.token);
    const tokenRecord = await this.authTokenRepository.findByTokenHash(hash);

    if (!tokenRecord || tokenRecord.type !== 'password_reset' || !tokenRecord.isActive()) {
      throw new ValidationError('Invalid or expired password reset token');
    }

    const user = await this.userRepository.findById(tokenRecord.userId);
    if (!user) {
      throw new NotFoundError('User', tokenRecord.userId);
    }

    const newHash = await this.hashService.hash(input.newPassword);
    user.changePasswordHash(newHash);
    await this.userRepository.update(user);

    tokenRecord.markUsed();
    await this.authTokenRepository.update(tokenRecord);

    // Revoke all refresh tokens & active sessions after password reset.
    await this.authTokenRepository.revokeAllForUserByType(user.id, 'refresh');
    await this.sessionService.revokeAllUserSessions(user.id);

    return { reset: true };
  }
}
