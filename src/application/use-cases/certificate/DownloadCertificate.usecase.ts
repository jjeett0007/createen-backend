import { UserRole } from '@domain/entities/User.entity';
import { ICertificateRepository } from '@domain/repositories/ICertificateRepository';
import { IMediaAssetRepository } from '@domain/repositories/IMediaAssetRepository';
import { IMediaDeliveryService, SignedPlaybackUrl } from '@application/interfaces/IMediaDeliveryService';
import { ForbiddenError, NotFoundError } from '@domain/errors/DomainError';

export class DownloadCertificateUseCase {
  constructor(
    private readonly certificateRepository: ICertificateRepository,
    private readonly mediaRepository: IMediaAssetRepository,
    private readonly mediaDeliveryService: IMediaDeliveryService,
  ) {}

  async execute(input: {
    certificateId: string;
    userId: string;
    userRole: UserRole;
  }): Promise<{ certificateId: string; download: SignedPlaybackUrl }> {
    const cert = await this.certificateRepository.findById(input.certificateId);
    if (!cert) throw new NotFoundError('Certificate', input.certificateId);

    if (input.userRole !== 'admin' && cert.userId !== input.userId) {
      throw new ForbiddenError('Cannot access another user’s certificate');
    }

    const asset = await this.mediaRepository.findById(cert.mediaAssetId);
    if (!asset) throw new NotFoundError('MediaAsset', cert.mediaAssetId);

    const download = await this.mediaDeliveryService.createSignedPlaybackUrl(
      asset.objectKey,
      3600,
    );

    return { certificateId: cert.id, download };
  }
}
