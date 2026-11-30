import { LessonProgress } from '@domain/entities/LessonProgress.entity';

export interface ILessonProgressRepository {
  upsert(progress: LessonProgress): Promise<LessonProgress>;
  findByUserAndLesson(userId: string, lessonId: string): Promise<LessonProgress | null>;
  findByUserAndLessonIds(userId: string, lessonIds: string[]): Promise<LessonProgress[]>;
  findByUserId(userId: string): Promise<LessonProgress[]>;
}
