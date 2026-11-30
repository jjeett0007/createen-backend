import { User } from '@domain/entities/User.entity';
import { IUserRepository } from '@domain/repositories/IUserRepository';
import { NotFoundError } from '@domain/errors/DomainError';
import { UpdateUserDTO } from '@application/dtos/UpdateUser.dto';

export class UpdateUserUseCase {
  constructor(private readonly userRepository: IUserRepository) {}

  async execute(id: string, input: UpdateUserDTO): Promise<User> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new NotFoundError('User', id);
    }

    if (input.name) user.rename(input.name);
    if (input.role) user.changeRole(input.role);

    return this.userRepository.update(user);
  }
}
