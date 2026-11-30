import { IProgramRepository } from '@domain/repositories/IProgramRepository';
import { NotFoundError } from '@domain/errors/DomainError';

export class DeleteProgramUseCase {
  constructor(private readonly programRepository: IProgramRepository) {}

  async execute(id: string): Promise<void> {
    const program = await this.programRepository.findById(id);
    if (!program) {
      throw new NotFoundError('Program', id);
    }
    await this.programRepository.delete(id);
  }
}
