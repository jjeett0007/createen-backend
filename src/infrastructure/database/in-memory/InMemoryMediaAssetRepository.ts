import { MediaAsset, MediaStatus } from '@domain/entities/MediaAsset.entity';
import { IMediaAssetRepository } from '@domain/repositories/IMediaAssetRepository';

export class InMemoryMediaAssetRepository implements IMediaAssetRepository {
  private readonly assets = new Map<string, MediaAsset>();

  async create(asset: MediaAsset): Promise<MediaAsset> {
    this.assets.set(asset.id, asset);
    return asset;
  }

  async findById(id: string): Promise<MediaAsset | null> {
    return this.assets.get(id) ?? null;
  }

  async findByObjectKey(objectKey: string): Promise<MediaAsset | null> {
    for (const asset of this.assets.values()) {
      if (asset.objectKey === objectKey) return asset;
    }
    return null;
  }

  async findAll(filter?: { tenantId?: string; status?: MediaStatus }): Promise<MediaAsset[]> {
    return Array.from(this.assets.values()).filter((a) => {
      if (filter?.tenantId && a.tenantId !== filter.tenantId) return false;
      if (filter?.status && a.status !== filter.status) return false;
      return true;
    });
  }

  async findStalePending(olderThan: Date): Promise<MediaAsset[]> {
    return Array.from(this.assets.values()).filter(
      (a) => a.status === 'pending' && a.createdAt < olderThan,
    );
  }

  async update(asset: MediaAsset): Promise<MediaAsset> {
    this.assets.set(asset.id, asset);
    return asset;
  }

  async delete(id: string): Promise<void> {
    this.assets.delete(id);
  }
}
