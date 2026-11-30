import { Program } from '@domain/entities/Program.entity';

export interface IProgramRepository {
  create(program: Program): Promise<Program>;
  findById(id: string): Promise<Program | null>;
  findBySlug(slug: string): Promise<Program | null>;
  findAll(filter?: { tenantId?: string; publishedOnly?: boolean }): Promise<Program[]>;
  update(program: Program): Promise<Program>;
  delete(id: string): Promise<void>;
}
