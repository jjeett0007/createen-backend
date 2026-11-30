import { PrismaClient, Enrollment as PrismaEnrollment } from '@prisma/client';
import { Enrollment, EnrollmentStatus } from '@domain/entities/Enrollment.entity';
import { IEnrollmentRepository } from '@domain/repositories/IEnrollmentRepository';

export class PrismaEnrollmentRepository implements IEnrollmentRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(enrollment: Enrollment): Promise<Enrollment> {
    const row = await this.prisma.enrollment.create({
      data: {
        id: enrollment.id,
        userId: enrollment.userId,
        programId: enrollment.programId,
        purchaseId: enrollment.purchaseId,
        status: enrollment.status,
        enrolledAt: enrollment.enrolledAt,
        completedAt: enrollment.completedAt,
      },
    });
    return this.toDomain(row);
  }

  async findById(id: string): Promise<Enrollment | null> {
    const row = await this.prisma.enrollment.findUnique({ where: { id } });
    return row ? this.toDomain(row) : null;
  }

  async findByUserAndProgram(userId: string, programId: string): Promise<Enrollment | null> {
    const row = await this.prisma.enrollment.findUnique({
      where: { userId_programId: { userId, programId } },
    });
    return row ? this.toDomain(row) : null;
  }

  async findByUserId(userId: string): Promise<Enrollment[]> {
    const rows = await this.prisma.enrollment.findMany({ where: { userId } });
    return rows.map((r) => this.toDomain(r));
  }

  async findAll(filter?: {
    programId?: string;
    status?: EnrollmentStatus;
  }): Promise<Enrollment[]> {
    const rows = await this.prisma.enrollment.findMany({
      where: {
        ...(filter?.programId ? { programId: filter.programId } : {}),
        ...(filter?.status ? { status: filter.status } : {}),
      },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map((r) => this.toDomain(r));
  }

  async update(enrollment: Enrollment): Promise<Enrollment> {
    const row = await this.prisma.enrollment.update({
      where: { id: enrollment.id },
      data: {
        purchaseId: enrollment.purchaseId,
        status: enrollment.status,
        completedAt: enrollment.completedAt,
      },
    });
    return this.toDomain(row);
  }

  private toDomain(row: PrismaEnrollment): Enrollment {
    return Enrollment.fromPersistence({
      id: row.id,
      userId: row.userId,
      programId: row.programId,
      purchaseId: row.purchaseId,
      status: row.status,
      enrolledAt: row.enrolledAt,
      completedAt: row.completedAt,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    });
  }
}
