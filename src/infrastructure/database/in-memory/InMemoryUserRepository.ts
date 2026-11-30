import { User } from '@domain/entities/User.entity';
import { IUserRepository } from '@domain/repositories/IUserRepository';

/**
 * In-memory implementation of IUserRepository — zero external
 * dependencies, useful for local development, demos, and unit tests.
 * Swap for PrismaUserRepository via container/di-container.ts.
 */
export class InMemoryUserRepository implements IUserRepository {
  private users = new Map<string, User>();

  async findById(id: string): Promise<User | null> {
    return this.users.get(id) ?? null;
  }

  async findByEmail(email: string): Promise<User | null> {
    for (const user of this.users.values()) {
      if (user.email === email) return user;
    }
    return null;
  }

  async findAll(tenantId: string): Promise<User[]> {
    return Array.from(this.users.values()).filter((u) => u.tenantId === tenantId);
  }

  async create(user: User): Promise<User> {
    this.users.set(user.id, user);
    return user;
  }

  async update(user: User): Promise<User> {
    this.users.set(user.id, user);
    return user;
  }

  async delete(id: string): Promise<void> {
    this.users.delete(id);
  }
}
