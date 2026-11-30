import { User } from '@domain/entities/User.entity';
import { IUserRepository } from '@domain/repositories/IUserRepository';

export class GetAllUsersUseCase {
  constructor(private readonly userRepository: IUserRepository) {}

  async execute(tenantId: string): Promise<User[]> {
    return this.userRepository.findAll(tenantId);
  }
}
