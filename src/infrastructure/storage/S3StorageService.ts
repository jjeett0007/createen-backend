import {
  S3Client,
  PutObjectCommand,
  HeadObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import {
  CreateSignedUploadInput,
  IStorageService,
  SignedUploadResponse,
  VerifiedStorageObject,
} from '@application/interfaces/IStorageService';
import { ensureRootPrefix, resolveMediaCategory } from '@shared/utils/storagePath';

export interface S3StorageConfig {
  region: string;
  bucket: string;
  accessKeyId: string;
  secretAccessKey: string;
  folder?: string;
}

export class S3StorageService implements IStorageService {
  readonly driver = 's3' as const;
  private readonly client: S3Client;
  private readonly baseFolder: string;

  constructor(private readonly config: S3StorageConfig) {
    this.baseFolder = (config.folder ?? '').replace(/^\/+|\/+$/g, '');
    this.client = new S3Client({
      region: config.region,
      credentials:
        config.accessKeyId && config.secretAccessKey
          ? {
              accessKeyId: config.accessKeyId,
              secretAccessKey: config.secretAccessKey,
            }
          : undefined,
    });
  }

  private resolveKey(objectKey: string, mimeType?: string): string {
    const clean = objectKey.replace(/^\/+/, '');
    const withCategory =
      mimeType && !/^(image|audio|video|documents)\//.test(clean) && !clean.startsWith(`${this.baseFolder}/`)
        ? `${resolveMediaCategory(mimeType)}/${clean}`
        : clean;
    return ensureRootPrefix(this.baseFolder, withCategory);
  }

  async createSignedUpload(input: CreateSignedUploadInput): Promise<SignedUploadResponse> {
    const expiresIn = input.expiresInSeconds ?? 600;
    const fullKey = this.resolveKey(input.objectKey, input.mimeType);

    const command = new PutObjectCommand({
      Bucket: this.config.bucket,
      Key: fullKey,
      ContentType: input.mimeType,
      ContentLength: input.sizeBytes,
    });

    const uploadUrl = await getSignedUrl(this.client, command, { expiresIn });

    return {
      driver: this.driver,
      uploadUrl,
      method: 'PUT',
      headers: { 'Content-Type': input.mimeType },
      fields: {},
      objectKey: fullKey,
      expiresAt: new Date(Date.now() + expiresIn * 1000),
    };
  }

  async verifyObjectExists(objectKey: string): Promise<VerifiedStorageObject> {
    const fullKey = this.resolveKey(objectKey);
    try {
      const head = await this.client.send(
        new HeadObjectCommand({
          Bucket: this.config.bucket,
          Key: fullKey,
        }),
      );
      return {
        exists: true,
        sizeBytes: head.ContentLength,
        mimeType: head.ContentType,
        publicUrl: null,
      };
    } catch {
      return { exists: false };
    }
  }

  async putObject(
    objectKey: string,
    content: Buffer,
    mimeType: string,
  ): Promise<{ publicUrl: string | null }> {
    const fullKey = this.resolveKey(objectKey, mimeType);
    await this.client.send(
      new PutObjectCommand({
        Bucket: this.config.bucket,
        Key: fullKey,
        Body: content,
        ContentType: mimeType,
      }),
    );
    return { publicUrl: null };
  }

  async getObject(objectKey: string): Promise<Buffer> {
    const fullKey = this.resolveKey(objectKey);
    const res = await this.client.send(
      new GetObjectCommand({
        Bucket: this.config.bucket,
        Key: fullKey,
      }),
    );
    if (!res.Body) {
      throw new Error(`Empty S3 body for key "${fullKey}"`);
    }
    const bytes = await res.Body.transformToByteArray();
    return Buffer.from(bytes);
  }

  async deleteObject(objectKey: string): Promise<void> {
    const fullKey = this.resolveKey(objectKey);
    await this.client.send(
      new DeleteObjectCommand({
        Bucket: this.config.bucket,
        Key: fullKey,
      }),
    );
  }
}
