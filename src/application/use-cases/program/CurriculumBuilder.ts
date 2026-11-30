import { Module } from '@domain/entities/Module.entity';
import { Lesson } from '@domain/entities/Lesson.entity';
import { IModuleRepository } from '@domain/repositories/IModuleRepository';
import { ILessonRepository } from '@domain/repositories/ILessonRepository';

export interface ModuleWithLessons {
  module: Module;
  lessons: Lesson[];
}

export async function loadProgramCurriculum(
  programId: string,
  moduleRepository: IModuleRepository,
  lessonRepository: ILessonRepository,
  publishedLessonsOnly: boolean,
): Promise<ModuleWithLessons[]> {
  const modules = await moduleRepository.findByProgramId(programId);
  const lessons = await lessonRepository.findByModuleIds(modules.map((m) => m.id));

  const byModule = new Map<string, Lesson[]>();
  for (const lesson of lessons) {
    if (publishedLessonsOnly && !lesson.isPublished) continue;
    const list = byModule.get(lesson.moduleId) ?? [];
    list.push(lesson);
    byModule.set(lesson.moduleId, list);
  }

  return modules.map((mod) => ({
    module: mod,
    lessons: (byModule.get(mod.id) ?? []).sort((a, b) => a.sortOrder - b.sortOrder),
  }));
}
