import { Program } from '@domain/entities/Program.entity';
import { IProgramRepository } from '@domain/repositories/IProgramRepository';

export class InMemoryProgramRepository implements IProgramRepository {
  private readonly programs = new Map<string, Program>();

  async create(program: Program): Promise<Program> {
    this.programs.set(program.id, program);
    return program;
  }

  async findById(id: string): Promise<Program | null> {
    return this.programs.get(id) ?? null;
  }

  async findBySlug(slug: string): Promise<Program | null> {
    for (const p of this.programs.values()) {
      if (p.slug === slug) return p;
    }
    return null;
  }

  async findAll(filter?: { tenantId?: string; publishedOnly?: boolean }): Promise<Program[]> {
    return Array.from(this.programs.values())
      .filter((p) => {
        if (filter?.tenantId && p.tenantId !== filter.tenantId) return false;
        if (filter?.publishedOnly && !p.isPublished) return false;
        return true;
      })
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  }

  async update(program: Program): Promise<Program> {
    this.programs.set(program.id, program);
    return program;
  }

  async delete(id: string): Promise<void> {
    this.programs.delete(id);
  }
}
