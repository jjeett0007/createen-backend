import { PrismaClient, Program as PrismaProgram } from '@prisma/client';
import { Program } from '@domain/entities/Program.entity';
import { IProgramRepository } from '@domain/repositories/IProgramRepository';

export class PrismaProgramRepository implements IProgramRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(program: Program): Promise<Program> {
    const row = await this.prisma.program.create({
      data: {
        id: program.id,
        tenantId: program.tenantId,
        title: program.title,
        slug: program.slug,
        subtitle: program.subtitle,
        description: program.description,
        thumbnailAssetId: program.thumbnailAssetId,
        priceCents: program.priceCents,
        currency: program.currency,
        isPublished: program.isPublished,
        isFlagship: program.isFlagship,
      },
    });
    return this.toDomain(row);
  }

  async findById(id: string): Promise<Program | null> {
    const row = await this.prisma.program.findUnique({ where: { id } });
    return row ? this.toDomain(row) : null;
  }

  async findBySlug(slug: string): Promise<Program | null> {
    const row = await this.prisma.program.findUnique({ where: { slug } });
    return row ? this.toDomain(row) : null;
  }

  async findAll(filter?: { tenantId?: string; publishedOnly?: boolean }): Promise<Program[]> {
    const rows = await this.prisma.program.findMany({
      where: {
        ...(filter?.tenantId ? { tenantId: filter.tenantId } : {}),
        ...(filter?.publishedOnly ? { isPublished: true } : {}),
      },
      orderBy: { createdAt: 'asc' },
    });
    return rows.map((r) => this.toDomain(r));
  }

  async update(program: Program): Promise<Program> {
    const row = await this.prisma.program.update({
      where: { id: program.id },
      data: {
        title: program.title,
        slug: program.slug,
        subtitle: program.subtitle,
        description: program.description,
        thumbnailAssetId: program.thumbnailAssetId,
        priceCents: program.priceCents,
        currency: program.currency,
        isPublished: program.isPublished,
        isFlagship: program.isFlagship,
      },
    });
    return this.toDomain(row);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.program.deleteMany({ where: { id } });
  }

  private toDomain(row: PrismaProgram): Program {
    return Program.fromPersistence({
      id: row.id,
      tenantId: row.tenantId,
      title: row.title,
      slug: row.slug,
      subtitle: row.subtitle,
      description: row.description,
      thumbnailAssetId: row.thumbnailAssetId,
      priceCents: row.priceCents,
      currency: row.currency,
      isPublished: row.isPublished,
      isFlagship: row.isFlagship,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    });
  }
}
