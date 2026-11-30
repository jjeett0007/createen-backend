import { PrismaClient, AuthToken as PrismaAuthToken } from '@prisma/client';
import { AuthToken, AuthTokenType } from '@domain/entities/AuthToken.entity';
import { IAuthTokenRepository } from '@domain/repositories/IAuthTokenRepository';

export class PrismaAuthTokenRepository implements IAuthTokenRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(token: AuthToken): Promise<AuthToken> {
    const row = await this.prisma.authToken.create({
      data: {
        id: token.id,
        userId: token.userId,
        type: token.type,
        tokenHash: token.tokenHash,
        expiresAt: token.expiresAt,
        usedAt: token.usedAt,
        revokedAt: token.revokedAt,
      },
    });
    return this.toDomain(row);
  }

  async findByTokenHash(tokenHash: string): Promise<AuthToken | null> {
    const row = await this.prisma.authToken.findUnique({ where: { tokenHash } });
    return row ? this.toDomain(row) : null;
  }

  async update(token: AuthToken): Promise<AuthToken> {
    const row = await this.prisma.authToken.update({
      where: { id: token.id },
      data: {
        usedAt: token.usedAt,
        revokedAt: token.revokedAt,
      },
    });
    return this.toDomain(row);
  }

  async revokeAllForUserByType(userId: string, type: AuthTokenType): Promise<void> {
    await this.prisma.authToken.updateMany({
      where: { userId, type, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  private toDomain(row: PrismaAuthToken): AuthToken {
    return AuthToken.fromPersistence({
      id: row.id,
      userId: row.userId,
      type: row.type,
      tokenHash: row.tokenHash,
      expiresAt: row.expiresAt,
      usedAt: row.usedAt,
      revokedAt: row.revokedAt,
      createdAt: row.createdAt,
    });
  }
}
