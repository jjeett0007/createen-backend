import { AuthToken, AuthTokenType } from '@domain/entities/AuthToken.entity';
import { IAuthTokenRepository } from '@domain/repositories/IAuthTokenRepository';

export class InMemoryAuthTokenRepository implements IAuthTokenRepository {
  private readonly tokens = new Map<string, AuthToken>();

  async create(token: AuthToken): Promise<AuthToken> {
    this.tokens.set(token.id, token);
    return token;
  }

  async findByTokenHash(tokenHash: string): Promise<AuthToken | null> {
    for (const token of this.tokens.values()) {
      if (token.tokenHash === tokenHash) return token;
    }
    return null;
  }

  async update(token: AuthToken): Promise<AuthToken> {
    this.tokens.set(token.id, token);
    return token;
  }

  async revokeAllForUserByType(userId: string, type: AuthTokenType): Promise<void> {
    const now = new Date();
    for (const token of this.tokens.values()) {
      if (token.userId === userId && token.type === type && !token.revokedAt) {
        token.revoke(now);
      }
    }
  }
}
