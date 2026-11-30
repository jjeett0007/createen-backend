import { MediaAsset, MediaStatus } from '@domain/entities/MediaAsset.entity';

export interface IMediaAssetRepository {
  create(asset: MediaAsset): Promise<MediaAsset>;
  findById(id: string): Promise<MediaAsset | null>;
  findByObjectKey(objectKey: string): Promise<MediaAsset | null>;
  findAll(filter?: { tenantId?: string; status?: MediaStatus }): Promise<MediaAsset[]>;
  findStalePending(olderThan: Date): Promise<MediaAsset[]>;
  update(asset: MediaAsset): Promise<MediaAsset>;
  delete(id: string): Promise<void>;
}
