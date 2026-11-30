import { IAuthTokenRepository } from '@domain/repositories/IAuthTokenRepository';
import { ITokenService } from '@application/interfaces/ITokenService';
import { ISessionService } from '@application/interfaces/ISessionService';
import { LogoutDTO } from '@application/dtos/Auth.dto';

export class LogoutUserUseCase {
  constructor(
    private readonly authTokenRepository: IAuthTokenRepository,
    private readonly tokenService: ITokenService,
    private readonly sessionService: ISessionService,
  ) {}

  async execute(input: LogoutDTO): Promise<void> {
    await this.sessionService.revokeSession(input.userId, input.sessionId);

    if (input.refreshToken) {
      const hash = this.tokenService.hashOpaqueToken(input.refreshToken);
      const tokenRecord = await this.authTokenRepository.findByTokenHash(hash);
      if (tokenRecord && tokenRecord.userId === input.userId && !tokenRecord.revokedAt) {
        tokenRecord.revoke();
        await this.authTokenRepository.update(tokenRecord);
      }
    }
  }
}
