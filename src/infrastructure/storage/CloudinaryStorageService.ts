import path from 'path';
import { v2 as cloudinary } from 'cloudinary';
import {
  CreateSignedUploadInput,
  IStorageService,
  SignedUploadResponse,
  VerifiedStorageObject,
} from '@application/interfaces/IStorageService';
import {
  ensureRootPrefix,
  joinStoragePath,
  resolveMediaCategory,
} from '@shared/utils/storagePath';

export interface CloudinaryStorageConfig {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
  baseFolder: string;
}

/**
 * Cloudinary groups both video and audio under `resource_type: 'video'`,
 * images under `'image'`, and documents/PDFs/archives under `'raw'`.
 */
function resolveCloudinaryResourceType(mimeType: string): 'video' | 'image' | 'raw' {
  const category = resolveMediaCategory(mimeType);
  if (category === 'image') return 'image';
  if (category === 'video' || category === 'audio') return 'video';
  return 'raw';
}

export class CloudinaryStorageService implements IStorageService {
  readonly driver = 'cloudinary' as const;

  constructor(private readonly config: CloudinaryStorageConfig) {
    cloudinary.config({
      cloud_name: config.cloudName,
      api_key: config.apiKey,
      api_secret: config.apiSecret,
      secure: true,
    });
  }

  async createSignedUpload(input: CreateSignedUploadInput): Promise<SignedUploadResponse> {
    const expiresIn = input.expiresInSeconds ?? 600;
    const timestamp = Math.floor(Date.now() / 1000);
    const category = resolveMediaCategory(input.mimeType);
    const folder = joinStoragePath(this.config.baseFolder, category);
    const resourceType = resolveCloudinaryResourceType(input.mimeType);

    const fileBaseName = path.posix.basename(input.objectKey);
    const publicId = resourceType === 'raw' ? fileBaseName : fileBaseName.replace(/\.[^/.]+$/, '');

    const paramsToSign = {
      folder,
      public_id: publicId,
      timestamp,
      type: 'authenticated',
    };

    const signature = cloudinary.utils.api_sign_request(
      paramsToSign,
      this.config.apiSecret,
    );

    return {
      driver: this.driver,
      uploadUrl: `https://api.cloudinary.com/v1_1/${this.config.cloudName}/${resourceType}/upload`,
      method: 'POST',
      headers: {},
      fields: {
        api_key: this.config.apiKey,
        timestamp: String(timestamp),
        signature,
        folder,
        public_id: publicId,
        type: 'authenticated',
      },
      objectKey: joinStoragePath(folder, publicId),
      expiresAt: new Date((timestamp + expiresIn) * 1000),
    };
  }

  async verifyObjectExists(objectKey: string): Promise<VerifiedStorageObject> {
    const fullKey = ensureRootPrefix(this.config.baseFolder, objectKey);
    for (const resourceType of ['video', 'image', 'raw'] as const) {
      try {
        const res = await cloudinary.api.resource(fullKey, {
          resource_type: resourceType,
          type: 'authenticated',
        });
        return {
          exists: true,
          sizeBytes: typeof res.bytes === 'number' ? res.bytes : undefined,
          mimeType: res.format ? `${resourceType}/${res.format}` : undefined,
          publicUrl: res.secure_url ?? null,
        };
      } catch {
        // Try next resource type
      }
    }
    return { exists: false };
  }

  async putObject(
    objectKey: string,
    content: Buffer,
    mimeType: string,
  ): Promise<{ publicUrl: string | null }> {
    const resourceType = resolveCloudinaryResourceType(mimeType);
    const category = resolveMediaCategory(mimeType);
    const cleanKey = objectKey.replace(/^\/+/, '');
    const withCategory = /^(image|audio|video|documents)\//.test(cleanKey)
      ? cleanKey
      : joinStoragePath(category, cleanKey);
    const fullKey = ensureRootPrefix(this.config.baseFolder, withCategory);
    const publicId = resourceType === 'raw' ? fullKey : fullKey.replace(/\.[^/.]+$/, '');

    const result = await new Promise<{ secure_url?: string }>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          public_id: publicId,
          resource_type: resourceType,
          type: 'authenticated',
          overwrite: true,
        },
        (error, res) => {
          if (error) reject(error);
          else resolve(res ?? {});
        },
      );
      stream.end(content);
    });

    return { publicUrl: result.secure_url ?? null };
  }

  async deleteObject(objectKey: string): Promise<void> {
    const fullKey = ensureRootPrefix(this.config.baseFolder, objectKey);
    for (const resourceType of ['video', 'image', 'raw'] as const) {
      try {
        const res = await cloudinary.uploader.destroy(fullKey, {
          resource_type: resourceType,
          type: 'authenticated',
        });
        if (res?.result === 'ok') return;
      } catch {
        // Continue attempting remaining resource types
      }
    }
  }
}
