import { Module } from '@domain/entities/Module.entity';
import { IModuleRepository } from '@domain/repositories/IModuleRepository';

export class InMemoryModuleRepository implements IModuleRepository {
  private readonly modules = new Map<string, Module>();

  async create(mod: Module): Promise<Module> {
    this.modules.set(mod.id, mod);
    return mod;
  }

  async findById(id: string): Promise<Module | null> {
    return this.modules.get(id) ?? null;
  }

  async findByProgramId(programId: string): Promise<Module[]> {
    return Array.from(this.modules.values())
      .filter((m) => m.programId === programId)
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }

  async update(mod: Module): Promise<Module> {
    this.modules.set(mod.id, mod);
    return mod;
  }

  async delete(id: string): Promise<void> {
    this.modules.delete(id);
  }
}
