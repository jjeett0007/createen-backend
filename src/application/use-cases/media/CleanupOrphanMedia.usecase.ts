import { IMediaAssetRepository } from '@domain/repositories/IMediaAssetRepository';
import { IStorageService } from '@application/interfaces/IStorageService';

export class CleanupOrphanMediaUseCase {
  constructor(
    private readonly mediaRepository: IMediaAssetRepository,
    private readonly storageService: IStorageService,
  ) {}

  async execute(olderThanHours = 24): Promise<{ cleanedCount: number }> {
    const cutoff = new Date(Date.now() - olderThanHours * 60 * 60 * 1000);
    const stale = await this.mediaRepository.findStalePending(cutoff);

    let cleanedCount = 0;
    for (const asset of stale) {
      await this.storageService.deleteObject(asset.objectKey).catch(() => {});
      asset.markDeleted();
      await this.mediaRepository.update(asset);
      cleanedCount += 1;
    }

    return { cleanedCount };
  }
}
