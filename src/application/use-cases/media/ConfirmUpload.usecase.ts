import { MediaAsset } from '@domain/entities/MediaAsset.entity';
import { IMediaAssetRepository } from '@domain/repositories/IMediaAssetRepository';
import { IStorageService } from '@application/interfaces/IStorageService';
import { NotFoundError, ValidationError } from '@domain/errors/DomainError';
import { ConfirmUploadDTO } from '@application/dtos/Media.dto';

export class ConfirmUploadUseCase {
  constructor(
    private readonly mediaRepository: IMediaAssetRepository,
    private readonly storageService: IStorageService,
    private readonly maxUploadSizeBytes: number,
  ) {}

  async execute(input: ConfirmUploadDTO): Promise<MediaAsset> {
    const asset = await this.mediaRepository.findById(input.assetId);
    if (!asset) {
      throw new NotFoundError('MediaAsset', input.assetId);
    }
    if (asset.status === 'deleted') {
      throw new ValidationError('Media asset has been deleted');
    }

    const verification = await this.storageService.verifyObjectExists(asset.objectKey);
    if (!verification.exists) {
      throw new ValidationError('Uploaded file was not found in storage');
    }

    if (verification.sizeBytes !== undefined && verification.sizeBytes > this.maxUploadSizeBytes) {
      await this.storageService.deleteObject(asset.objectKey).catch(() => {});
      throw new ValidationError('Uploaded file exceeds maximum allowed size');
    }

    asset.confirm(verification.publicUrl);
    return this.mediaRepository.update(asset);
  }
}
