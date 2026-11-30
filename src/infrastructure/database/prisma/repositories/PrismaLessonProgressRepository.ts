import { PrismaClient, LessonProgress as PrismaLessonProgress } from '@prisma/client';
import { LessonProgress } from '@domain/entities/LessonProgress.entity';
import { ILessonProgressRepository } from '@domain/repositories/ILessonProgressRepository';

export class PrismaLessonProgressRepository implements ILessonProgressRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async upsert(progress: LessonProgress): Promise<LessonProgress> {
    const row = await this.prisma.lessonProgress.upsert({
      where: {
        userId_lessonId: { userId: progress.userId, lessonId: progress.lessonId },
      },
      create: {
        id: progress.id,
        userId: progress.userId,
        lessonId: progress.lessonId,
        watchedSeconds: progress.watchedSeconds,
        isCompleted: progress.isCompleted,
        completedAt: progress.completedAt,
        lastAccessedAt: progress.lastAccessedAt,
      },
      update: {
        watchedSeconds: progress.watchedSeconds,
        isCompleted: progress.isCompleted,
        completedAt: progress.completedAt,
        lastAccessedAt: progress.lastAccessedAt,
      },
    });
    return this.toDomain(row);
  }

  async findByUserAndLesson(userId: string, lessonId: string): Promise<LessonProgress | null> {
    const row = await this.prisma.lessonProgress.findUnique({
      where: { userId_lessonId: { userId, lessonId } },
    });
    return row ? this.toDomain(row) : null;
  }

  async findByUserAndLessonIds(userId: string, lessonIds: string[]): Promise<LessonProgress[]> {
    if (lessonIds.length === 0) return [];
    const rows = await this.prisma.lessonProgress.findMany({
      where: { userId, lessonId: { in: lessonIds } },
    });
    return rows.map((r) => this.toDomain(r));
  }

  async findByUserId(userId: string): Promise<LessonProgress[]> {
    const rows = await this.prisma.lessonProgress.findMany({ where: { userId } });
    return rows.map((r) => this.toDomain(r));
  }

  private toDomain(row: PrismaLessonProgress): LessonProgress {
    return LessonProgress.fromPersistence({
      id: row.id,
      userId: row.userId,
      lessonId: row.lessonId,
      watchedSeconds: row.watchedSeconds,
      isCompleted: row.isCompleted,
      completedAt: row.completedAt,
      lastAccessedAt: row.lastAccessedAt,
      updatedAt: row.updatedAt,
    });
  }
}
