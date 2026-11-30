import { MediaAsset, MediaStatus } from '@domain/entities/MediaAsset.entity';
import { IMediaAssetRepository } from '@domain/repositories/IMediaAssetRepository';

export class ListMediaAssetsUseCase {
  constructor(private readonly mediaRepository: IMediaAssetRepository) {}

  async execute(filter?: { tenantId?: string; status?: MediaStatus }): Promise<MediaAsset[]> {
    return this.mediaRepository.findAll(filter);
  }
}
