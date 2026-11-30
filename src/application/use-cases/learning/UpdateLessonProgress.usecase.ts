import { v4 as uuidv4 } from 'uuid';
import { LessonProgress } from '@domain/entities/LessonProgress.entity';
import { ILessonRepository } from '@domain/repositories/ILessonRepository';
import { IModuleRepository } from '@domain/repositories/IModuleRepository';
import { IProgramRepository } from '@domain/repositories/IProgramRepository';
import { IEnrollmentRepository } from '@domain/repositories/IEnrollmentRepository';
import { ILessonProgressRepository } from '@domain/repositories/ILessonProgressRepository';
import { ForbiddenError, NotFoundError } from '@domain/errors/DomainError';
import { UpdateLessonProgressDTO } from '@application/dtos/Learning.dto';
import { IssueCertificateUseCase } from '@application/use-cases/certificate/IssueCertificate.usecase';

export class UpdateLessonProgressUseCase {
  constructor(
    private readonly lessonRepository: ILessonRepository,
    private readonly moduleRepository: IModuleRepository,
    private readonly programRepository: IProgramRepository,
    private readonly enrollmentRepository: IEnrollmentRepository,
    private readonly progressRepository: ILessonProgressRepository,
    private readonly issueCertificateUseCase: IssueCertificateUseCase,
  ) {}

  async execute(input: UpdateLessonProgressDTO) {
    const lesson = await this.lessonRepository.findById(input.lessonId);
    if (!lesson) throw new NotFoundError('Lesson', input.lessonId);

    const mod = await this.moduleRepository.findById(lesson.moduleId);
    if (!mod) throw new NotFoundError('Module', lesson.moduleId);

    const program = await this.programRepository.findById(mod.programId);
    if (!program) throw new NotFoundError('Program', mod.programId);

    const enrollment = await this.enrollmentRepository.findByUserAndProgram(
      input.userId,
      program.id,
    );
    if (!enrollment || !enrollment.hasAccess()) {
      throw new ForbiddenError('Active enrollment required to track lesson progress');
    }

    const existing = await this.progressRepository.findByUserAndLesson(
      input.userId,
      lesson.id,
    );

    const progress = existing
      ? existing
      : LessonProgress.create({
          id: uuidv4(),
          userId: input.userId,
          lessonId: lesson.id,
        });

    progress.updateProgress(input.watchedSeconds, input.completed);
    const saved = await this.progressRepository.upsert(progress);

    // Check if the learner has now completed all published lessons in the program.
    const modules = await this.moduleRepository.findByProgramId(program.id);
    const lessons = (await this.lessonRepository.findByModuleIds(modules.map((m) => m.id))).filter(
      (l) => l.isPublished,
    );
    const allProgress = await this.progressRepository.findByUserAndLessonIds(
      input.userId,
      lessons.map((l) => l.id),
    );
    const completedIds = new Set(allProgress.filter((p) => p.isCompleted).map((p) => p.lessonId));
    const completedCount = lessons.filter((l) => completedIds.has(l.id)).length;
    const percentage = lessons.length === 0 ? 0 : Math.round((completedCount / lessons.length) * 100);

    let certificateIssued = false;
    if (lessons.length > 0 && completedCount === lessons.length) {
      await this.issueCertificateUseCase
        .execute({ userId: input.userId, programId: program.id })
        .then(() => {
          certificateIssued = true;
        })
        .catch(() => {});
    }

    return {
      progress: saved.toJSON(),
      programProgress: {
        programId: program.id,
        completedLessons: completedCount,
        totalLessons: lessons.length,
        percentage,
        certificateIssued,
      },
    };
  }
}
