import { IUserRepository } from '@domain/repositories/IUserRepository';
import { IAuthTokenRepository } from '@domain/repositories/IAuthTokenRepository';
import { IHashService } from '@application/interfaces/IHashService';
import { ISessionService } from '@application/interfaces/ISessionService';
import { NotFoundError, UnauthorizedError } from '@domain/errors/DomainError';
import { ChangePasswordDTO } from '@application/dtos/Profile.dto';

export class ChangePasswordUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly authTokenRepository: IAuthTokenRepository,
    private readonly hashService: IHashService,
    private readonly sessionService: ISessionService,
  ) {}

  async execute(userId: string, input: ChangePasswordDTO): Promise<void> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundError('User', userId);
    }

    const matches = await this.hashService.compare(input.currentPassword, user.passwordHash);
    if (!matches) {
      throw new UnauthorizedError('Current password is incorrect');
    }

    const newHash = await this.hashService.hash(input.newPassword);
    user.changePasswordHash(newHash);
    await this.userRepository.update(user);

    await this.authTokenRepository.revokeAllForUserByType(user.id, 'refresh');
    await this.sessionService.revokeAllUserSessions(user.id);
  }
}
