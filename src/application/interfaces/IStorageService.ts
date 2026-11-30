import { MediaPurpose, StorageDriverType } from '@domain/entities/MediaAsset.entity';

export interface CreateSignedUploadInput {
  objectKey: string;
  folder: string;
  mimeType: string;
  sizeBytes: number;
  purpose: MediaPurpose;
  expiresInSeconds?: number;
}

export interface SignedUploadResponse {
  driver: StorageDriverType;
  uploadUrl: string;
  method: 'PUT' | 'POST';
  headers: Record<string, string>;
  fields: Record<string, string>;
  objectKey: string;
  expiresAt: Date;
}

export interface VerifiedStorageObject {
  exists: boolean;
  sizeBytes?: number;
  mimeType?: string;
  publicUrl?: string | null;
}

/**
 * Port for object storage operations (AWS S3, Cloudinary, or Local disk).
 */
export interface IStorageService {
  readonly driver: StorageDriverType;
  createSignedUpload(input: CreateSignedUploadInput): Promise<SignedUploadResponse>;
  verifyObjectExists(objectKey: string): Promise<VerifiedStorageObject>;
  putObject(objectKey: string, content: Buffer, mimeType: string): Promise<{ publicUrl: string | null }>;
  getObject?(objectKey: string): Promise<Buffer>;
  deleteObject(objectKey: string): Promise<void>;
}
