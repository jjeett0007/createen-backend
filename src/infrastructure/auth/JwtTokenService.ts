import crypto from 'crypto';
import jwt, { SignOptions } from 'jsonwebtoken';
import {
  AccessTokenPayload,
  ITokenService,
  RefreshTokenPayload,
} from '@application/interfaces/ITokenService';
import { UnauthorizedError } from '@domain/errors/DomainError';

export interface JwtConfig {
  accessSecret: string;
  refreshSecret: string;
  accessExpiresIn: string;
  refreshExpiresIn: string;
}

export class JwtTokenService implements ITokenService {
  constructor(private readonly config: JwtConfig) {}

  signAccessToken(payload: AccessTokenPayload): string {
    return jwt.sign(payload, this.config.accessSecret, {
      expiresIn: this.config.accessExpiresIn as SignOptions['expiresIn'],
    });
  }

  signRefreshToken(payload: RefreshTokenPayload): string {
    return jwt.sign(payload, this.config.refreshSecret, {
      expiresIn: this.config.refreshExpiresIn as SignOptions['expiresIn'],
    });
  }

  verifyAccessToken(token: string): AccessTokenPayload {
    try {
      return jwt.verify(token, this.config.accessSecret) as AccessTokenPayload;
    } catch {
      throw new UnauthorizedError('Invalid or expired access token');
    }
  }

  verifyRefreshToken(token: string): RefreshTokenPayload {
    try {
      return jwt.verify(token, this.config.refreshSecret) as RefreshTokenPayload;
    } catch {
      throw new UnauthorizedError('Invalid or expired refresh token');
    }
  }

  generateOpaqueToken(): string {
    return crypto.randomBytes(32).toString('hex');
  }

  hashOpaqueToken(rawToken: string): string {
    return crypto.createHash('sha256').update(rawToken).digest('hex');
  }
}
