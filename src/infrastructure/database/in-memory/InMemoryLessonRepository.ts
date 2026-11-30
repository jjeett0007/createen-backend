import { Lesson, LessonResource } from '@domain/entities/Lesson.entity';
import { ILessonRepository } from '@domain/repositories/ILessonRepository';

export class InMemoryLessonRepository implements ILessonRepository {
  private readonly lessons = new Map<string, Lesson>();
  private readonly resources = new Map<string, LessonResource>();

  async create(lesson: Lesson): Promise<Lesson> {
    this.lessons.set(lesson.id, lesson);
    return lesson;
  }

  async findById(id: string): Promise<Lesson | null> {
    return this.lessons.get(id) ?? null;
  }

  async findByModuleId(moduleId: string): Promise<Lesson[]> {
    return Array.from(this.lessons.values())
      .filter((l) => l.moduleId === moduleId)
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }

  async findByModuleIds(moduleIds: string[]): Promise<Lesson[]> {
    const idSet = new Set(moduleIds);
    return Array.from(this.lessons.values())
      .filter((l) => idSet.has(l.moduleId))
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }

  async update(lesson: Lesson): Promise<Lesson> {
    this.lessons.set(lesson.id, lesson);
    return lesson;
  }

  async delete(id: string): Promise<void> {
    this.lessons.delete(id);
    for (const [resId, res] of this.resources.entries()) {
      if (res.lessonId === id) this.resources.delete(resId);
    }
  }

  async addResource(resource: LessonResource): Promise<LessonResource> {
    this.resources.set(resource.id, resource);
    return resource;
  }

  async findResourcesByLessonId(lessonId: string): Promise<LessonResource[]> {
    return Array.from(this.resources.values())
      .filter((r) => r.lessonId === lessonId)
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }

  async findResourceById(resourceId: string): Promise<LessonResource | null> {
    return this.resources.get(resourceId) ?? null;
  }

  async deleteResource(resourceId: string): Promise<void> {
    this.resources.delete(resourceId);
  }
}
