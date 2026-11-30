export type StorageDriverType = 'local' | 's3' | 'cloudinary';
export type MediaPurpose =
  | 'lesson_video'
  | 'lesson_resource'
  | 'program_thumbnail'
  | 'certificate_pdf'
  | 'receipt_pdf';
export type MediaStatus = 'pending' | 'confirmed' | 'deleted';

export interface MediaAssetProps {
  id: string;
  tenantId: string;
  uploadedById: string;
  purpose: MediaPurpose;
  driver: StorageDriverType;
  objectKey: string;
  publicUrl: string | null;
  mimeType: string;
  sizeBytes: number;
  status: MediaStatus;
  createdAt: Date;
  updatedAt: Date;
}

export class MediaAsset {
  private constructor(private props: MediaAssetProps) {}

  static create(
    props: Omit<MediaAssetProps, 'status' | 'publicUrl' | 'createdAt' | 'updatedAt'> & {
      status?: MediaStatus;
      publicUrl?: string | null;
    },
  ): MediaAsset {
    const now = new Date();
    return new MediaAsset({
      ...props,
      publicUrl: props.publicUrl ?? null,
      status: props.status ?? 'pending',
      createdAt: now,
      updatedAt: now,
    });
  }

  static fromPersistence(props: MediaAssetProps): MediaAsset {
    return new MediaAsset(props);
  }

  get id(): string {
    return this.props.id;
  }

  get tenantId(): string {
    return this.props.tenantId;
  }

  get uploadedById(): string {
    return this.props.uploadedById;
  }

  get purpose(): MediaPurpose {
    return this.props.purpose;
  }

  get driver(): StorageDriverType {
    return this.props.driver;
  }

  get objectKey(): string {
    return this.props.objectKey;
  }

  get publicUrl(): string | null {
    return this.props.publicUrl;
  }

  get mimeType(): string {
    return this.props.mimeType;
  }

  get sizeBytes(): number {
    return this.props.sizeBytes;
  }

  get status(): MediaStatus {
    return this.props.status;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get updatedAt(): Date {
    return this.props.updatedAt;
  }

  confirm(publicUrl?: string | null): void {
    this.props.status = 'confirmed';
    if (publicUrl !== undefined) {
      this.props.publicUrl = publicUrl;
    }
    this.props.updatedAt = new Date();
  }

  markDeleted(): void {
    this.props.status = 'deleted';
    this.props.updatedAt = new Date();
  }

  toJSON() {
    return {
      id: this.props.id,
      tenantId: this.props.tenantId,
      uploadedById: this.props.uploadedById,
      purpose: this.props.purpose,
      driver: this.props.driver,
      objectKey: this.props.objectKey,
      publicUrl: this.props.publicUrl,
      mimeType: this.props.mimeType,
      sizeBytes: this.props.sizeBytes,
      status: this.props.status,
      createdAt: this.props.createdAt,
      updatedAt: this.props.updatedAt,
    };
  }
}
