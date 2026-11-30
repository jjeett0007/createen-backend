import { User } from '@domain/entities/User.entity';
import { IUserRepository } from '@domain/repositories/IUserRepository';
import { IHashService } from '@application/interfaces/IHashService';
import { IEmailService } from '@application/interfaces/IEmailService';
import { ForbiddenError, UnauthorizedError } from '@domain/errors/DomainError';
import { LoginDTO } from '@application/dtos/Auth.dto';
import { AuthTokenIssuer, IssuedAuthTokens } from '@application/use-cases/auth/AuthTokenIssuer';

export class LoginUserUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly hashService: IHashService,
    private readonly tokenIssuer: AuthTokenIssuer,
    private readonly emailService: IEmailService,
  ) {}

  async execute(input: LoginDTO): Promise<{ user: User; tokens: IssuedAuthTokens }> {
    const email = input.email.trim().toLowerCase();
    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    if (!user.isActive) {
      throw new ForbiddenError('Account has been deactivated');
    }

    const passwordMatch = await this.hashService.compare(input.password, user.passwordHash);
    if (!passwordMatch) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const loginAt = new Date();
    user.recordLogin(loginAt);
    await this.userRepository.update(user);

    const tokens = await this.tokenIssuer.issueForUser(user);

    await this.emailService
      .sendLoginNotification({
        to: user.email,
        name: user.name,
        loginAt,
        ipAddress: input.ipAddress,
      })
      .catch(() => {});

    return { user, tokens };
  }
}
