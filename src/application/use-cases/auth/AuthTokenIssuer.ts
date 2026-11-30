import { v4 as uuidv4 } from 'uuid';
import { User } from '@domain/entities/User.entity';
import { AuthToken } from '@domain/entities/AuthToken.entity';
import { IAuthTokenRepository } from '@domain/repositories/IAuthTokenRepository';
import { ITokenService } from '@application/interfaces/ITokenService';
import { ISessionService } from '@application/interfaces/ISessionService';

export interface IssuedAuthTokens {
  accessToken: string;
  refreshToken: string;
  sessionId: string;
}

const DEFAULT_SESSION_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 days

/**
 * Shared helper for issuing an access + refresh token pair, storing the hashed
 * refresh token for rotation, and registering the active session (§17 limit).
 */
export class AuthTokenIssuer {
  constructor(
    private readonly authTokenRepository: IAuthTokenRepository,
    private readonly tokenService: ITokenService,
    private readonly sessionService: ISessionService,
    private readonly sessionTtlSeconds = DEFAULT_SESSION_TTL_SECONDS,
  ) {}

  async issueForUser(user: User, existingSessionId?: string): Promise<IssuedAuthTokens> {
    const sessionId = existingSessionId ?? uuidv4();
    const tokenId = uuidv4();

    await this.sessionService.registerSession(user.id, sessionId, this.sessionTtlSeconds);

    const accessToken = this.tokenService.signAccessToken({
      sub: user.id,
      tenantId: user.tenantId,
      role: user.role,
      sessionId,
    });

    const refreshToken = this.tokenService.signRefreshToken({
      sub: user.id,
      tenantId: user.tenantId,
      sessionId,
      tokenId,
    });

    const refreshRecord = AuthToken.create({
      id: tokenId,
      userId: user.id,
      type: 'refresh',
      tokenHash: this.tokenService.hashOpaqueToken(refreshToken),
      expiresAt: new Date(Date.now() + this.sessionTtlSeconds * 1000),
    });
    await this.authTokenRepository.create(refreshRecord);

    return { accessToken, refreshToken, sessionId };
  }
}
