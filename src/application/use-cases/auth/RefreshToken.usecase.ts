import { User } from '@domain/entities/User.entity';
import { IUserRepository } from '@domain/repositories/IUserRepository';
import { IAuthTokenRepository } from '@domain/repositories/IAuthTokenRepository';
import { ITokenService } from '@application/interfaces/ITokenService';
import { ISessionService } from '@application/interfaces/ISessionService';
import { ForbiddenError, UnauthorizedError } from '@domain/errors/DomainError';
import { RefreshTokenDTO } from '@application/dtos/Auth.dto';
import { AuthTokenIssuer, IssuedAuthTokens } from '@application/use-cases/auth/AuthTokenIssuer';

export class RefreshTokenUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly authTokenRepository: IAuthTokenRepository,
    private readonly tokenService: ITokenService,
    private readonly sessionService: ISessionService,
    private readonly tokenIssuer: AuthTokenIssuer,
  ) {}

  async execute(input: RefreshTokenDTO): Promise<{ user: User; tokens: IssuedAuthTokens }> {
    const payload = this.tokenService.verifyRefreshToken(input.refreshToken);
    const hash = this.tokenService.hashOpaqueToken(input.refreshToken);

    const storedToken = await this.authTokenRepository.findByTokenHash(hash);
    if (!storedToken || storedToken.type !== 'refresh' || !storedToken.isActive()) {
      throw new UnauthorizedError('Refresh token is invalid or revoked');
    }

    const sessionActive = await this.sessionService.isSessionActive(
      payload.sub,
      payload.sessionId,
    );
    if (!sessionActive) {
      throw new UnauthorizedError('Session is no longer active');
    }

    const user = await this.userRepository.findById(payload.sub);
    if (!user) {
      throw new UnauthorizedError('User not found');
    }
    if (!user.isActive) {
      throw new ForbiddenError('Account has been deactivated');
    }

    // Rotate refresh token: mark the consumed token used before issuing the new pair.
    storedToken.markUsed();
    await this.authTokenRepository.update(storedToken);

    const tokens = await this.tokenIssuer.issueForUser(user, payload.sessionId);
    return { user, tokens };
  }
}
