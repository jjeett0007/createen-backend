import { PrismaClient, MediaAsset as PrismaMediaAsset } from '@prisma/client';
import { MediaAsset, MediaStatus } from '@domain/entities/MediaAsset.entity';
import { IMediaAssetRepository } from '@domain/repositories/IMediaAssetRepository';

export class PrismaMediaAssetRepository implements IMediaAssetRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(asset: MediaAsset): Promise<MediaAsset> {
    const row = await this.prisma.mediaAsset.create({
      data: {
        id: asset.id,
        tenantId: asset.tenantId,
        uploadedById: asset.uploadedById,
        purpose: asset.purpose,
        driver: asset.driver,
        objectKey: asset.objectKey,
        publicUrl: asset.publicUrl,
        mimeType: asset.mimeType,
        sizeBytes: asset.sizeBytes,
        status: asset.status,
      },
    });
    return this.toDomain(row);
  }

  async findById(id: string): Promise<MediaAsset | null> {
    const row = await this.prisma.mediaAsset.findUnique({ where: { id } });
    return row ? this.toDomain(row) : null;
  }

  async findByObjectKey(objectKey: string): Promise<MediaAsset | null> {
    const row = await this.prisma.mediaAsset.findUnique({ where: { objectKey } });
    return row ? this.toDomain(row) : null;
  }

  async findAll(filter?: { tenantId?: string; status?: MediaStatus }): Promise<MediaAsset[]> {
    const rows = await this.prisma.mediaAsset.findMany({
      where: {
        ...(filter?.tenantId ? { tenantId: filter.tenantId } : {}),
        ...(filter?.status ? { status: filter.status } : {}),
      },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map((r) => this.toDomain(r));
  }

  async findStalePending(olderThan: Date): Promise<MediaAsset[]> {
    const rows = await this.prisma.mediaAsset.findMany({
      where: {
        status: 'pending',
        createdAt: { lt: olderThan },
      },
    });
    return rows.map((r) => this.toDomain(r));
  }

  async update(asset: MediaAsset): Promise<MediaAsset> {
    const row = await this.prisma.mediaAsset.update({
      where: { id: asset.id },
      data: {
        publicUrl: asset.publicUrl,
        status: asset.status,
      },
    });
    return this.toDomain(row);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.mediaAsset.deleteMany({ where: { id } });
  }

  private toDomain(row: PrismaMediaAsset): MediaAsset {
    return MediaAsset.fromPersistence({
      id: row.id,
      tenantId: row.tenantId,
      uploadedById: row.uploadedById,
      purpose: row.purpose,
      driver: row.driver,
      objectKey: row.objectKey,
      publicUrl: row.publicUrl,
      mimeType: row.mimeType,
      sizeBytes: row.sizeBytes,
      status: row.status,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    });
  }
}
