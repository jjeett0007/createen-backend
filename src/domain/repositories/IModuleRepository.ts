import { Module } from '@domain/entities/Module.entity';

export interface IModuleRepository {
  create(mod: Module): Promise<Module>;
  findById(id: string): Promise<Module | null>;
  findByProgramId(programId: string): Promise<Module[]>;
  update(mod: Module): Promise<Module>;
  delete(id: string): Promise<void>;
}
