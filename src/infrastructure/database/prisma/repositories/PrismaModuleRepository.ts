import { PrismaClient, Module as PrismaModule } from '@prisma/client';
import { Module } from '@domain/entities/Module.entity';
import { IModuleRepository } from '@domain/repositories/IModuleRepository';

export class PrismaModuleRepository implements IModuleRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(mod: Module): Promise<Module> {
    const row = await this.prisma.module.create({
      data: {
        id: mod.id,
        programId: mod.programId,
        title: mod.title,
        description: mod.description,
        sortOrder: mod.sortOrder,
      },
    });
    return this.toDomain(row);
  }

  async findById(id: string): Promise<Module | null> {
    const row = await this.prisma.module.findUnique({ where: { id } });
    return row ? this.toDomain(row) : null;
  }

  async findByProgramId(programId: string): Promise<Module[]> {
    const rows = await this.prisma.module.findMany({
      where: { programId },
      orderBy: { sortOrder: 'asc' },
    });
    return rows.map((r) => this.toDomain(r));
  }

  async update(mod: Module): Promise<Module> {
    const row = await this.prisma.module.update({
      where: { id: mod.id },
      data: {
        title: mod.title,
        description: mod.description,
        sortOrder: mod.sortOrder,
      },
    });
    return this.toDomain(row);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.module.deleteMany({ where: { id } });
  }

  private toDomain(row: PrismaModule): Module {
    return Module.fromPersistence({
      id: row.id,
      programId: row.programId,
      title: row.title,
      description: row.description,
      sortOrder: row.sortOrder,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    });
  }
}
