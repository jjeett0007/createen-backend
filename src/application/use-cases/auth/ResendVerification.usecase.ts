import { v4 as uuidv4 } from 'uuid';
import { AuthToken } from '@domain/entities/AuthToken.entity';
import { IUserRepository } from '@domain/repositories/IUserRepository';
import { IAuthTokenRepository } from '@domain/repositories/IAuthTokenRepository';
import { ITokenService } from '@application/interfaces/ITokenService';
import { IEmailService } from '@application/interfaces/IEmailService';
import { ResendVerificationDTO } from '@application/dtos/Auth.dto';

export class ResendVerificationUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly authTokenRepository: IAuthTokenRepository,
    private readonly tokenService: ITokenService,
    private readonly emailService: IEmailService,
    private readonly appUrl: string,
  ) {}

  async execute(input: ResendVerificationDTO): Promise<{ sent: boolean }> {
    const email = input.email.trim().toLowerCase();
    const user = await this.userRepository.findByEmail(email);

    // Always return success without revealing account existence.
    if (!user || user.emailVerifiedAt) {
      return { sent: true };
    }

    await this.authTokenRepository.revokeAllForUserByType(user.id, 'email_verification');

    const rawToken = this.tokenService.generateOpaqueToken();
    const tokenRecord = AuthToken.create({
      id: uuidv4(),
      userId: user.id,
      type: 'email_verification',
      tokenHash: this.tokenService.hashOpaqueToken(rawToken),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });
    await this.authTokenRepository.create(tokenRecord);

    const verificationUrl = `${this.appUrl.replace(/\/$/, '')}/verify-email?token=${rawToken}`;
    await this.emailService
      .sendVerificationEmail({
        to: user.email,
        name: user.name,
        verificationUrl,
      })
      .catch(() => {});

    return { sent: true };
  }
}
