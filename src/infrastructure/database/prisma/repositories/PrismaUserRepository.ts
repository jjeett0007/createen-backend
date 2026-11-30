import { PrismaClient, User as PrismaUser } from '@prisma/client';
import { User } from '@domain/entities/User.entity';
import { IUserRepository } from '@domain/repositories/IUserRepository';

/**
 * Prisma/PostgreSQL implementation of IUserRepository. Maps between
 * Prisma rows and domain entities, so nothing outside infrastructure
 * ever sees a Prisma type.
 */
export class PrismaUserRepository implements IUserRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findById(id: string): Promise<User | null> {
    const row = await this.prisma.user.findUnique({ where: { id } });
    return row ? this.toDomain(row) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const row = await this.prisma.user.findUnique({ where: { email } });
    return row ? this.toDomain(row) : null;
  }

  async findAll(tenantId: string): Promise<User[]> {
    const rows = await this.prisma.user.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'asc' },
    });
    return rows.map((r) => this.toDomain(r));
  }

  async create(user: User): Promise<User> {
    const row = await this.prisma.user.create({ data: this.toPersistence(user) });
    return this.toDomain(row);
  }

  async update(user: User): Promise<User> {
    const { id, ...data } = this.toPersistence(user);
    const row = await this.prisma.user.update({ where: { id }, data });
    return this.toDomain(row);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.user.deleteMany({ where: { id } });
  }

  private toDomain(row: PrismaUser): User {
    return User.fromPersistence({
      id: row.id,
      name: row.name,
      email: row.email,
      passwordHash: row.passwordHash,
      role: row.role,
      tenantId: row.tenantId,
      emailVerifiedAt: row.emailVerifiedAt,
      isActive: row.isActive,
      lastLoginAt: row.lastLoginAt,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    });
  }

  private toPersistence(user: User) {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      passwordHash: user.passwordHash,
      role: user.role,
      tenantId: user.tenantId,
      emailVerifiedAt: user.emailVerifiedAt,
      isActive: user.isActive,
      lastLoginAt: user.lastLoginAt,
    };
  }
}
