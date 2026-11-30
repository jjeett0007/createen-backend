import { Module } from '@domain/entities/Module.entity';
import { IModuleRepository } from '@domain/repositories/IModuleRepository';
import { NotFoundError } from '@domain/errors/DomainError';
import { UpdateModuleDTO } from '@application/dtos/Course.dto';

export class UpdateModuleUseCase {
  constructor(private readonly moduleRepository: IModuleRepository) {}

  async execute(id: string, input: UpdateModuleDTO): Promise<Module> {
    const mod = await this.moduleRepository.findById(id);
    if (!mod) {
      throw new NotFoundError('Module', id);
    }

    mod.updateDetails(input);
    return this.moduleRepository.update(mod);
  }
}
