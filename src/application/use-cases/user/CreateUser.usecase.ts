import { v4 as uuidv4 } from 'uuid';
import { User } from '@domain/entities/User.entity';
import { IUserRepository } from '@domain/repositories/IUserRepository';
import { ConflictError } from '@domain/errors/DomainError';
import { CreateUserDTO } from '@application/dtos/CreateUser.dto';
import { IHashService } from '@application/interfaces/IHashService';
import { IEmailService } from '@application/interfaces/IEmailService';

/**
 * Use Case — orchestrates a single business operation.
 * Depends only on domain entities + repository/service interfaces,
 * injected via the constructor (see container/di-container.ts).
 */
export class CreateUserUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly hashService: IHashService,
    private readonly emailService: IEmailService,
  ) {}

  async execute(input: CreateUserDTO): Promise<User> {
    const existing = await this.userRepository.findByEmail(input.email);
    if (existing) {
      throw new ConflictError(`A user with email "${input.email}" already exists`);
    }

    const passwordHash = await this.hashService.hash(input.password);

    const user = User.create({
      id: uuidv4(),
      name: input.name,
      email: input.email,
      passwordHash,
      role: input.role,
      tenantId: input.tenantId,
    });

    const created = await this.userRepository.create(user);

    // Fire-and-forget side effect — failure here shouldn't fail the request.
    this.emailService.sendWelcomeEmail(created.email, created.name).catch(() => {
      /* swallow — a real app would log via shared/utils/logger */
    });

    return created;
  }
}
