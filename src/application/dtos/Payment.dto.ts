import { EnrollmentStatus } from '@domain/entities/Enrollment.entity';

export interface CreateCheckoutDTO {
  userId: string;
  userEmail: string;
  tenantId: string;
  programId: string;
  currency?: string;
  successUrl: string;
  cancelUrl: string;
}

export interface AdminManageEnrollmentDTO {
  userId: string;
  programId: string;
  status: EnrollmentStatus;
}
