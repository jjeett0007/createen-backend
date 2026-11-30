import { getSignedUrl } from '@aws-sdk/cloudfront-signer';
import {
  IMediaDeliveryService,
  SignedPlaybackUrl,
} from '@application/interfaces/IMediaDeliveryService';

export interface CloudFrontConfig {
  domain: string;
  keyPairId: string;
  privateKey: string;
}

export class CloudFrontMediaService implements IMediaDeliveryService {
  constructor(private readonly config: CloudFrontConfig) {}

  async createSignedPlaybackUrl(
    objectKey: string,
    expiresInSeconds = 3600,
  ): Promise<SignedPlaybackUrl> {
    const cleanKey = objectKey.replace(/^\/+/, '');
    const baseUrl = this.config.domain.startsWith('http')
      ? this.config.domain.replace(/\/$/, '')
      : `https://${this.config.domain.replace(/\/$/, '')}`;
    const targetUrl = `${baseUrl}/${cleanKey}`;
    const expiresAt = new Date(Date.now() + expiresInSeconds * 1000);

    const privateKey = this.config.privateKey.replace(/\\n/g, '\n');
    const signedUrl = getSignedUrl({
      url: targetUrl,
      keyPairId: this.config.keyPairId,
      privateKey,
      dateLessThan: expiresAt.toISOString(),
    });

    return {
      url: signedUrl,
      expiresAt,
      driver: 's3',
    };
  }
}
