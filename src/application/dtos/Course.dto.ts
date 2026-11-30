import { ContactLeadType } from '@domain/entities/ContactLead.entity';

export interface CreateProgramDTO {
  tenantId: string;
  title: string;
  slug: string;
  subtitle?: string | null;
  description: string;
  thumbnailAssetId?: string | null;
  priceCents: number;
  currency: string;
  isPublished?: boolean;
  isFlagship?: boolean;
}

export interface UpdateProgramDTO {
  title?: string;
  slug?: string;
  subtitle?: string | null;
  description?: string;
  thumbnailAssetId?: string | null;
  priceCents?: number;
  currency?: string;
  isPublished?: boolean;
  isFlagship?: boolean;
}

export interface CreateModuleDTO {
  programId: string;
  title: string;
  description?: string | null;
  sortOrder: number;
}

export interface UpdateModuleDTO {
  title?: string;
  description?: string | null;
  sortOrder?: number;
}

export interface CreateLessonDTO {
  moduleId: string;
  title: string;
  slug: string;
  description?: string | null;
  contentText?: string | null;
  videoAssetId?: string | null;
  durationSeconds?: number | null;
  sortOrder: number;
  isFreePreview?: boolean;
  isPublished?: boolean;
}

export interface UpdateLessonDTO {
  title?: string;
  slug?: string;
  description?: string | null;
  contentText?: string | null;
  videoAssetId?: string | null;
  durationSeconds?: number | null;
  sortOrder?: number;
  isFreePreview?: boolean;
  isPublished?: boolean;
}

export interface AttachLessonResourceDTO {
  lessonId: string;
  mediaAssetId: string;
  title: string;
  sortOrder?: number;
}

export interface SubmitContactLeadDTO {
  type: ContactLeadType;
  name?: string | null;
  email: string;
  subject?: string | null;
  message?: string | null;
}
