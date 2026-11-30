import { User } from '@domain/entities/User.entity';
import { IUserRepository } from '@domain/repositories/IUserRepository';
import { NotFoundError } from '@domain/errors/DomainError';
import { UpdateProfileDTO } from '@application/dtos/Profile.dto';

export class UpdateProfileUseCase {
  constructor(private readonly userRepository: IUserRepository) {}

  async execute(userId: string, input: UpdateProfileDTO): Promise<User> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundError('User', userId);
    }

    if (input.name !== undefined) {
      user.rename(input.name.trim());
    }

    return this.userRepository.update(user);
  }
}
