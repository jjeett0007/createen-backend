import { v4 as uuidv4 } from 'uuid';
import { Module } from '@domain/entities/Module.entity';
import { IProgramRepository } from '@domain/repositories/IProgramRepository';
import { IModuleRepository } from '@domain/repositories/IModuleRepository';
import { NotFoundError } from '@domain/errors/DomainError';
import { CreateModuleDTO } from '@application/dtos/Course.dto';

export class CreateModuleUseCase {
  constructor(
    private readonly programRepository: IProgramRepository,
    private readonly moduleRepository: IModuleRepository,
  ) {}

  async execute(input: CreateModuleDTO): Promise<Module> {
    const program = await this.programRepository.findById(input.programId);
    if (!program) {
      throw new NotFoundError('Program', input.programId);
    }

    const mod = Module.create({
      id: uuidv4(),
      programId: input.programId,
      title: input.title,
      description: input.description,
      sortOrder: input.sortOrder,
    });

    return this.moduleRepository.create(mod);
  }
}
