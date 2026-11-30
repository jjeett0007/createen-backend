import { LessonProgress } from '@domain/entities/LessonProgress.entity';
import { ILessonProgressRepository } from '@domain/repositories/ILessonProgressRepository';

export class InMemoryLessonProgressRepository implements ILessonProgressRepository {
  private readonly records = new Map<string, LessonProgress>();

  private key(userId: string, lessonId: string): string {
    return `${userId}:${lessonId}`;
  }

  async upsert(progress: LessonProgress): Promise<LessonProgress> {
    this.records.set(this.key(progress.userId, progress.lessonId), progress);
    return progress;
  }

  async findByUserAndLesson(userId: string, lessonId: string): Promise<LessonProgress | null> {
    return this.records.get(this.key(userId, lessonId)) ?? null;
  }

  async findByUserAndLessonIds(userId: string, lessonIds: string[]): Promise<LessonProgress[]> {
    const idSet = new Set(lessonIds);
    return Array.from(this.records.values()).filter(
      (p) => p.userId === userId && idSet.has(p.lessonId),
    );
  }

  async findByUserId(userId: string): Promise<LessonProgress[]> {
    return Array.from(this.records.values()).filter((p) => p.userId === userId);
  }
}
