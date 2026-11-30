import { v2 as cloudinary } from 'cloudinary';
import {
  IMediaDeliveryService,
  SignedPlaybackUrl,
} from '@application/interfaces/IMediaDeliveryService';

export class CloudinaryMediaService implements IMediaDeliveryService {
  constructor(cloudName: string, apiKey: string, apiSecret: string) {
    cloudinary.config({
      cloud_name: cloudName,
      api_key: apiKey,
      api_secret: apiSecret,
      secure: true,
    });
  }

  private resolveResourceType(objectKey: string): 'image' | 'video' | 'raw' {
    const normalized = objectKey.toLowerCase();
    if (
      normalized.includes('/image/') ||
      normalized.startsWith('image/') ||
      normalized.includes('program_thumbnail')
    ) {
      return 'image';
    }
    if (
      normalized.includes('/video/') ||
      normalized.startsWith('video/') ||
      normalized.includes('/audio/') ||
      normalized.startsWith('audio/')
    ) {
      return 'video';
    }
    if (
      normalized.includes('/documents/') ||
      normalized.startsWith('documents/') ||
      normalized.includes('lesson_resource') ||
      normalized.endsWith('.pdf')
    ) {
      return 'raw';
    }
    return 'video';
  }

  async createSignedPlaybackUrl(
    objectKey: string,
    expiresInSeconds = 3600,
  ): Promise<SignedPlaybackUrl> {
    const expiresAtUnix = Math.floor(Date.now() / 1000) + expiresInSeconds;
    const resourceType = this.resolveResourceType(objectKey);

    const url = cloudinary.url(objectKey, {
      resource_type: resourceType,
      type: 'authenticated',
      sign_url: true,
      expires_at: expiresAtUnix,
      secure: true,
    });

    return {
      url,
      expiresAt: new Date(expiresAtUnix * 1000),
      driver: 'cloudinary',
    };
  }
}
