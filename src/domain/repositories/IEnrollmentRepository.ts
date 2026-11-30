import { Enrollment, EnrollmentStatus } from '@domain/entities/Enrollment.entity';

export interface IEnrollmentRepository {
  create(enrollment: Enrollment): Promise<Enrollment>;
  findById(id: string): Promise<Enrollment | null>;
  findByUserAndProgram(userId: string, programId: string): Promise<Enrollment | null>;
  findByUserId(userId: string): Promise<Enrollment[]>;
  findAll(filter?: { programId?: string; status?: EnrollmentStatus }): Promise<Enrollment[]>;
  update(enrollment: Enrollment): Promise<Enrollment>;
}
