import { IUserRepository } from '@domain/repositories/IUserRepository';
import { IAuthTokenRepository } from '@domain/repositories/IAuthTokenRepository';
import { ITokenService } from '@application/interfaces/ITokenService';
import { NotFoundError, ValidationError } from '@domain/errors/DomainError';
import { VerifyEmailDTO } from '@application/dtos/Auth.dto';

export class VerifyEmailUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly authTokenRepository: IAuthTokenRepository,
    private readonly tokenService: ITokenService,
  ) {}

  async execute(input: VerifyEmailDTO): Promise<{ verified: boolean }> {
    const hash = this.tokenService.hashOpaqueToken(input.token);
    const tokenRecord = await this.authTokenRepository.findByTokenHash(hash);

    if (!tokenRecord || tokenRecord.type !== 'email_verification' || !tokenRecord.isActive()) {
      throw new ValidationError('Invalid or expired verification token');
    }

    const user = await this.userRepository.findById(tokenRecord.userId);
    if (!user) {
      throw new NotFoundError('User', tokenRecord.userId);
    }

    user.verifyEmail();
    await this.userRepository.update(user);

    tokenRecord.markUsed();
    await this.authTokenRepository.update(tokenRecord);

    return { verified: true };
  }
}
