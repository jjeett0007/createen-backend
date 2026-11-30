import { User } from '@domain/entities/User.entity';
import { IUserRepository } from '@domain/repositories/IUserRepository';
import { NotFoundError } from '@domain/errors/DomainError';

export class GetUserByIdUseCase {
  constructor(private readonly userRepository: IUserRepository) {}

  async execute(id: string): Promise<User> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new NotFoundError('User', id);
    }
    return user;
  }
}
