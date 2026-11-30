import {
  PrismaClient,
  Lesson as PrismaLesson,
  LessonResource as PrismaLessonResource,
} from '@prisma/client';
import { Lesson, LessonResource } from '@domain/entities/Lesson.entity';
import { ILessonRepository } from '@domain/repositories/ILessonRepository';

export class PrismaLessonRepository implements ILessonRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(lesson: Lesson): Promise<Lesson> {
    const row = await this.prisma.lesson.create({
      data: {
        id: lesson.id,
        moduleId: lesson.moduleId,
        title: lesson.title,
        slug: lesson.slug,
        description: lesson.description,
        contentText: lesson.contentText,
        videoAssetId: lesson.videoAssetId,
        durationSeconds: lesson.durationSeconds,
        sortOrder: lesson.sortOrder,
        isFreePreview: lesson.isFreePreview,
        isPublished: lesson.isPublished,
      },
    });
    return this.toDomain(row);
  }

  async findById(id: string): Promise<Lesson | null> {
    const row = await this.prisma.lesson.findUnique({ where: { id } });
    return row ? this.toDomain(row) : null;
  }

  async findByModuleId(moduleId: string): Promise<Lesson[]> {
    const rows = await this.prisma.lesson.findMany({
      where: { moduleId },
      orderBy: { sortOrder: 'asc' },
    });
    return rows.map((r) => this.toDomain(r));
  }

  async findByModuleIds(moduleIds: string[]): Promise<Lesson[]> {
    if (moduleIds.length === 0) return [];
    const rows = await this.prisma.lesson.findMany({
      where: { moduleId: { in: moduleIds } },
      orderBy: { sortOrder: 'asc' },
    });
    return rows.map((r) => this.toDomain(r));
  }

  async update(lesson: Lesson): Promise<Lesson> {
    const row = await this.prisma.lesson.update({
      where: { id: lesson.id },
      data: {
        title: lesson.title,
        slug: lesson.slug,
        description: lesson.description,
        contentText: lesson.contentText,
        videoAssetId: lesson.videoAssetId,
        durationSeconds: lesson.durationSeconds,
        sortOrder: lesson.sortOrder,
        isFreePreview: lesson.isFreePreview,
        isPublished: lesson.isPublished,
      },
    });
    return this.toDomain(row);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.lesson.deleteMany({ where: { id } });
  }

  async addResource(resource: LessonResource): Promise<LessonResource> {
    const row = await this.prisma.lessonResource.create({
      data: {
        id: resource.id,
        lessonId: resource.lessonId,
        mediaAssetId: resource.mediaAssetId,
        title: resource.title,
        sortOrder: resource.sortOrder,
      },
    });
    return this.resourceToDomain(row);
  }

  async findResourcesByLessonId(lessonId: string): Promise<LessonResource[]> {
    const rows = await this.prisma.lessonResource.findMany({
      where: { lessonId },
      orderBy: { sortOrder: 'asc' },
    });
    return rows.map((r) => this.resourceToDomain(r));
  }

  async findResourceById(resourceId: string): Promise<LessonResource | null> {
    const row = await this.prisma.lessonResource.findUnique({ where: { id: resourceId } });
    return row ? this.resourceToDomain(row) : null;
  }

  async deleteResource(resourceId: string): Promise<void> {
    await this.prisma.lessonResource.deleteMany({ where: { id: resourceId } });
  }

  private toDomain(row: PrismaLesson): Lesson {
    return Lesson.fromPersistence({
      id: row.id,
      moduleId: row.moduleId,
      title: row.title,
      slug: row.slug,
      description: row.description,
      contentText: row.contentText,
      videoAssetId: row.videoAssetId,
      durationSeconds: row.durationSeconds,
      sortOrder: row.sortOrder,
      isFreePreview: row.isFreePreview,
      isPublished: row.isPublished,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    });
  }

  private resourceToDomain(row: PrismaLessonResource): LessonResource {
    return LessonResource.fromPersistence({
      id: row.id,
      lessonId: row.lessonId,
      mediaAssetId: row.mediaAssetId,
      title: row.title,
      sortOrder: row.sortOrder,
      createdAt: row.createdAt,
    });
  }
}
