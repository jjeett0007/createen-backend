import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { MediaAsset, MediaPurpose } from '@domain/entities/MediaAsset.entity';
import { IMediaAssetRepository } from '@domain/repositories/IMediaAssetRepository';
import { IStorageService, SignedUploadResponse } from '@application/interfaces/IStorageService';
import { ValidationError } from '@domain/errors/DomainError';
import { RequestUploadSignatureDTO } from '@application/dtos/Media.dto';
import { joinStoragePath, resolveMediaCategory } from '@shared/utils/storagePath';

const ALLOWED_MIMES_BY_PURPOSE: Record<MediaPurpose, string[]> = {
  lesson_video: ['video/mp4', 'video/webm', 'video/quicktime'],
  lesson_resource: [
    'application/pdf',
    'application/zip',
    'text/plain',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'image/png',
    'image/jpeg',
    'image/webp',
    'audio/mpeg',
    'audio/mp4',
    'audio/wav',
    'audio/ogg',
    'audio/webm',
  ],
  program_thumbnail: ['image/jpeg', 'image/png', 'image/webp'],
  certificate_pdf: ['application/pdf'],
  receipt_pdf: ['application/pdf'],
};

export class RequestUploadSignatureUseCase {
  constructor(
    private readonly mediaRepository: IMediaAssetRepository,
    private readonly storageService: IStorageService,
    private readonly maxUploadSizeBytes: number,
  ) {}

  async execute(
    input: RequestUploadSignatureDTO,
  ): Promise<{ asset: MediaAsset; upload: SignedUploadResponse }> {
    if (input.sizeBytes <= 0 || input.sizeBytes > this.maxUploadSizeBytes) {
      throw new ValidationError(
        `File size must be between 1 byte and ${Math.floor(this.maxUploadSizeBytes / (1024 * 1024))} MB`,
      );
    }

    const allowedMimes = ALLOWED_MIMES_BY_PURPOSE[input.purpose] ?? [];
    if (!allowedMimes.includes(input.mimeType)) {
      throw new ValidationError(
        `Unsupported MIME type "${input.mimeType}" for purpose "${input.purpose}"`,
      );
    }

    const id = uuidv4();
    const rawExt = path.extname(input.fileName).replace(/[^a-zA-Z0-9.]/g, '').toLowerCase();
    const ext = rawExt || '';
    const categoryFolder = resolveMediaCategory(input.mimeType);
    const objectKey = joinStoragePath(categoryFolder, `${id}${ext}`);

    const upload = await this.storageService.createSignedUpload({
      objectKey,
      folder: categoryFolder,
      mimeType: input.mimeType,
      sizeBytes: input.sizeBytes,
      purpose: input.purpose,
    });

    const asset = MediaAsset.create({
      id,
      tenantId: input.tenantId,
      uploadedById: input.uploadedById,
      purpose: input.purpose,
      driver: this.storageService.driver,
      objectKey: upload.objectKey,
      mimeType: input.mimeType,
      sizeBytes: input.sizeBytes,
    });

    await this.mediaRepository.create(asset);
    return { asset, upload };
  }
}
