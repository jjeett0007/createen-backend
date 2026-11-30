import { Lesson, LessonResource } from '@domain/entities/Lesson.entity';

export interface ILessonRepository {
  create(lesson: Lesson): Promise<Lesson>;
  findById(id: string): Promise<Lesson | null>;
  findByModuleId(moduleId: string): Promise<Lesson[]>;
  findByModuleIds(moduleIds: string[]): Promise<Lesson[]>;
  update(lesson: Lesson): Promise<Lesson>;
  delete(id: string): Promise<void>;

  addResource(resource: LessonResource): Promise<LessonResource>;
  findResourcesByLessonId(lessonId: string): Promise<LessonResource[]>;
  findResourceById(resourceId: string): Promise<LessonResource | null>;
  deleteResource(resourceId: string): Promise<void>;
}
