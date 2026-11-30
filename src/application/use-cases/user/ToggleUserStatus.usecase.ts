import { User } from '@domain/entities/User.entity';
import { IUserRepository } from '@domain/repositories/IUserRepository';
import { IAuthTokenRepository } from '@domain/repositories/IAuthTokenRepository';
import { ISessionService } from '@application/interfaces/ISessionService';
import { NotFoundError } from '@domain/errors/DomainError';

export class ToggleUserStatusUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly authTokenRepository: IAuthTokenRepository,
    private readonly sessionService: ISessionService,
  ) {}

  async execute(id: string, isActive: boolean): Promise<User> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new NotFoundError('User', id);
    }

    user.setActive(isActive);
    const updated = await this.userRepository.update(user);

    if (!isActive) {
      await this.authTokenRepository.revokeAllForUserByType(id, 'refresh');
      await this.sessionService.revokeAllUserSessions(id);
    }

    return updated;
  }
}
