import { UserRole } from '@domain/entities/User.entity';

export interface AccessTokenPayload {
  sub: string;
  tenantId: string;
  role: UserRole;
  sessionId: string;
}

export interface RefreshTokenPayload {
  sub: string;
  tenantId: string;
  sessionId: string;
  tokenId: string;
}

export interface ITokenService {
  signAccessToken(payload: AccessTokenPayload): string;
  signRefreshToken(payload: RefreshTokenPayload): string;
  verifyAccessToken(token: string): AccessTokenPayload;
  verifyRefreshToken(token: string): RefreshTokenPayload;
  generateOpaqueToken(): string;
  hashOpaqueToken(rawToken: string): string;
}
