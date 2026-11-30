import { Program } from '@domain/entities/Program.entity';
import { IProgramRepository } from '@domain/repositories/IProgramRepository';

export class ListProgramsUseCase {
  constructor(private readonly programRepository: IProgramRepository) {}

  async execute(filter?: { tenantId?: string; publishedOnly?: boolean }): Promise<Program[]> {
    return this.programRepository.findAll(filter);
  }
}
