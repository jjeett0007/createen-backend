import { AuthToken, AuthTokenType } from '@domain/entities/AuthToken.entity';

export interface IAuthTokenRepository {
  create(token: AuthToken): Promise<AuthToken>;
  findByTokenHash(tokenHash: string): Promise<AuthToken | null>;
  update(token: AuthToken): Promise<AuthToken>;
  revokeAllForUserByType(userId: string, type: AuthTokenType): Promise<void>;
}
