import { IMediaAssetRepository } from '@domain/repositories/IMediaAssetRepository';
import { IStorageService } from '@application/interfaces/IStorageService';
import { NotFoundError } from '@domain/errors/DomainError';

export class DeleteMediaAssetUseCase {
  constructor(
    private readonly mediaRepository: IMediaAssetRepository,
    private readonly storageService: IStorageService,
  ) {}

  async execute(assetId: string): Promise<void> {
    const asset = await this.mediaRepository.findById(assetId);
    if (!asset) {
      throw new NotFoundError('MediaAsset', assetId);
    }

    // Delete from object storage first so DB never drops the key before storage confirms.
    await this.storageService.deleteObject(asset.objectKey);
    asset.markDeleted();
    await this.mediaRepository.update(asset);
  }
}
