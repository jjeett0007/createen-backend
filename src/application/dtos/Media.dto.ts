import { MediaPurpose } from '@domain/entities/MediaAsset.entity';

export interface RequestUploadSignatureDTO {
  tenantId: string;
  uploadedById: string;
  purpose: MediaPurpose;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
}

export interface ConfirmUploadDTO {
  assetId: string;
}
