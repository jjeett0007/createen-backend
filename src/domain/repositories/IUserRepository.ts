import { User } from '@domain/entities/User.entity';

/**
 * Repository contract — the domain/application layers depend on this
 * interface only. Concrete implementations live in infrastructure/.
 */
export interface IUserRepository {
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  findAll(tenantId: string): Promise<User[]>;
  create(user: User): Promise<User>;
  update(user: User): Promise<User>;
  delete(id: string): Promise<void>;
}
