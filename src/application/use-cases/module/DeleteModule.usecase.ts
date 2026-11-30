import { IModuleRepository } from '@domain/repositories/IModuleRepository';
import { NotFoundError } from '@domain/errors/DomainError';

export class DeleteModuleUseCase {
  constructor(private readonly moduleRepository: IModuleRepository) {}

  async execute(id: string): Promise<void> {
    const mod = await this.moduleRepository.findById(id);
    if (!mod) {
      throw new NotFoundError('Module', id);
    }
    await this.moduleRepository.delete(id);
  }
}
