import { Enrollment, EnrollmentStatus } from '@domain/entities/Enrollment.entity';
import { IEnrollmentRepository } from '@domain/repositories/IEnrollmentRepository';

export class InMemoryEnrollmentRepository implements IEnrollmentRepository {
  private readonly enrollments = new Map<string, Enrollment>();

  async create(enrollment: Enrollment): Promise<Enrollment> {
    this.enrollments.set(enrollment.id, enrollment);
    return enrollment;
  }

  async findById(id: string): Promise<Enrollment | null> {
    return this.enrollments.get(id) ?? null;
  }

  async findByUserAndProgram(userId: string, programId: string): Promise<Enrollment | null> {
    for (const e of this.enrollments.values()) {
      if (e.userId === userId && e.programId === programId) return e;
    }
    return null;
  }

  async findByUserId(userId: string): Promise<Enrollment[]> {
    return Array.from(this.enrollments.values()).filter((e) => e.userId === userId);
  }

  async findAll(filter?: {
    programId?: string;
    status?: EnrollmentStatus;
  }): Promise<Enrollment[]> {
    return Array.from(this.enrollments.values()).filter((e) => {
      if (filter?.programId && e.programId !== filter.programId) return false;
      if (filter?.status && e.status !== filter.status) return false;
      return true;
    });
  }

  async update(enrollment: Enrollment): Promise<Enrollment> {
    this.enrollments.set(enrollment.id, enrollment);
    return enrollment;
  }
}
