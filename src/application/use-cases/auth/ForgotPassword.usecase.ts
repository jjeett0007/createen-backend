import { v4 as uuidv4 } from 'uuid';
import { AuthToken } from '@domain/entities/AuthToken.entity';
import { IUserRepository } from '@domain/repositories/IUserRepository';
import { IAuthTokenRepository } from '@domain/repositories/IAuthTokenRepository';
import { ITokenService } from '@application/interfaces/ITokenService';
import { IEmailService } from '@application/interfaces/IEmailService';
import { ForgotPasswordDTO } from '@application/dtos/Auth.dto';

export class ForgotPasswordUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly authTokenRepository: IAuthTokenRepository,
    private readonly tokenService: ITokenService,
    private readonly emailService: IEmailService,
    private readonly appUrl: string,
  ) {}

  async execute(input: ForgotPasswordDTO): Promise<{ sent: boolean }> {
    const email = input.email.trim().toLowerCase();
    const user = await this.userRepository.findByEmail(email);

    // Avoid leaking whether an email exists.
    if (!user) {
      return { sent: true };
    }

    await this.authTokenRepository.revokeAllForUserByType(user.id, 'password_reset');

    const rawToken = this.tokenService.generateOpaqueToken();
    const tokenRecord = AuthToken.create({
      id: uuidv4(),
      userId: user.id,
      type: 'password_reset',
      tokenHash: this.tokenService.hashOpaqueToken(rawToken),
      expiresAt: new Date(Date.now() + 60 * 60 * 1000), // 1 hour
    });
    await this.authTokenRepository.create(tokenRecord);

    const resetUrl = `${this.appUrl.replace(/\/$/, '')}/reset-password?token=${rawToken}`;
    await this.emailService
      .sendPasswordResetEmail({
        to: user.email,
        name: user.name,
        resetUrl,
      })
      .catch(() => {});

    return { sent: true };
  }
}
