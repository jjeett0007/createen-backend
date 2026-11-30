import { Program } from '@domain/entities/Program.entity';
import { IProgramRepository } from '@domain/repositories/IProgramRepository';

export class GetPublicProgramsUseCase {
  constructor(private readonly programRepository: IProgramRepository) {}

  async execute(tenantId?: string): Promise<Program[]> {
    return this.programRepository.findAll({ tenantId, publishedOnly: true });
  }
}
