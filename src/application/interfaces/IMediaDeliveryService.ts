import { StorageDriverType } from '@domain/entities/MediaAsset.entity';

export interface SignedPlaybackUrl {
  url: string;
  expiresAt: Date;
  driver: StorageDriverType;
}

/**
 * Port for generating short-lived signed delivery URLs (CloudFront for S3,
 * Cloudinary authenticated URLs, or Local dev URLs).
 */
export interface IMediaDeliveryService {
  createSignedPlaybackUrl(objectKey: string, expiresInSeconds?: number): Promise<SignedPlaybackUrl>;
}
