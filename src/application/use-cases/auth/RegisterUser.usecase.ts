import { v4 as uuidv4 } from 'uuid';
import { User } from '@domain/entities/User.entity';
import { AuthToken } from '@domain/entities/AuthToken.entity';
import { IUserRepository } from '@domain/repositories/IUserRepository';
import { IAuthTokenRepository } from '@domain/repositories/IAuthTokenRepository';
import { IHashService } from '@application/interfaces/IHashService';
import { IEmailService } from '@application/interfaces/IEmailService';
import { ITokenService } from '@application/interfaces/ITokenService';
import { ConflictError } from '@domain/errors/DomainError';
import { RegisterDTO } from '@application/dtos/Auth.dto';

export class RegisterUserUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly authTokenRepository: IAuthTokenRepository,
    private readonly hashService: IHashService,
    private readonly tokenService: ITokenService,
    private readonly emailService: IEmailService,
    private readonly appUrl: string,
  ) {}

  async execute(input: RegisterDTO): Promise<{ user: User; verificationToken?: string }> {
    const email = input.email.trim().toLowerCase();
    const existing = await this.userRepository.findByEmail(email);
    if (existing) {
      throw new ConflictError(`A user with email "${email}" already exists`);
    }

    const passwordHash = await this.hashService.hash(input.password);
    const user = User.create({
      id: uuidv4(),
      name: input.name.trim(),
      email,
      passwordHash,
      // Public self-registration always assigns standard member/learner role.
      role: 'member',
      tenantId: input.tenantId ?? 'createen',
    });

    const created = await this.userRepository.create(user);

    const rawVerificationToken = this.tokenService.generateOpaqueToken();
    const tokenRecord = AuthToken.create({
      id: uuidv4(),
      userId: created.id,
      type: 'email_verification',
      tokenHash: this.tokenService.hashOpaqueToken(rawVerificationToken),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });
    await this.authTokenRepository.create(tokenRecord);

    const verificationUrl = `${this.appUrl.replace(/\/$/, '')}/verify-email?token=${rawVerificationToken}`;
    await this.emailService
      .sendVerificationEmail({
        to: created.email,
        name: created.name,
        verificationUrl,
      })
      .catch(() => {});

    await this.emailService.sendWelcomeEmail(created.email, created.name).catch(() => {});

    return { user: created };
  }
}
