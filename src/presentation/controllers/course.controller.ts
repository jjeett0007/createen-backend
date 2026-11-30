import { Request, Response } from 'express';
import { HttpStatus } from '@shared/constants/httpStatus';
import { UnauthorizedError } from '@domain/errors/DomainError';
import { CreateProgramUseCase } from '@application/use-cases/program/CreateProgram.usecase';
import { UpdateProgramUseCase } from '@application/use-cases/program/UpdateProgram.usecase';
import { DeleteProgramUseCase } from '@application/use-cases/program/DeleteProgram.usecase';
import { ListProgramsUseCase } from '@application/use-cases/program/ListPrograms.usecase';
import { GetProgramCurriculumUseCase } from '@application/use-cases/program/GetProgramCurriculum.usecase';
import { CreateModuleUseCase } from '@application/use-cases/module/CreateModule.usecase';
import { UpdateModuleUseCase } from '@application/use-cases/module/UpdateModule.usecase';
import { DeleteModuleUseCase } from '@application/use-cases/module/DeleteModule.usecase';
import { CreateLessonUseCase } from '@application/use-cases/lesson/CreateLesson.usecase';
import { UpdateLessonUseCase } from '@application/use-cases/lesson/UpdateLesson.usecase';
import { DeleteLessonUseCase } from '@application/use-cases/lesson/DeleteLesson.usecase';
import { AttachLessonResourceUseCase } from '@application/use-cases/lesson/AttachLessonResource.usecase';
import { DeleteLessonResourceUseCase } from '@application/use-cases/lesson/DeleteLessonResource.usecase';
import { GetLessonPlaybackUseCase } from '@application/use-cases/lesson/GetLessonPlayback.usecase';

export class CourseController {
  constructor(
    private readonly createProgramUseCase: CreateProgramUseCase,
    private readonly updateProgramUseCase: UpdateProgramUseCase,
    private readonly deleteProgramUseCase: DeleteProgramUseCase,
    private readonly listProgramsUseCase: ListProgramsUseCase,
    private readonly getCurriculumUseCase: GetProgramCurriculumUseCase,
    private readonly createModuleUseCase: CreateModuleUseCase,
    private readonly updateModuleUseCase: UpdateModuleUseCase,
    private readonly deleteModuleUseCase: DeleteModuleUseCase,
    private readonly createLessonUseCase: CreateLessonUseCase,
    private readonly updateLessonUseCase: UpdateLessonUseCase,
    private readonly deleteLessonUseCase: DeleteLessonUseCase,
    private readonly attachResourceUseCase: AttachLessonResourceUseCase,
    private readonly deleteResourceUseCase: DeleteLessonResourceUseCase,
    private readonly getLessonPlaybackUseCase: GetLessonPlaybackUseCase,
  ) {}

  // ---- Learner Endpoints ----

  listLearnerPrograms = async (req: Request, res: Response): Promise<void> => {
    const programs = await this.listProgramsUseCase.execute({
      tenantId: req.auth?.tenantId,
      publishedOnly: true,
    });
    res.status(HttpStatus.OK).json({ data: programs.map((p) => p.toJSON()) });
  };

  getLearnerProgramDetail = async (req: Request, res: Response): Promise<void> => {
    const data = await this.getCurriculumUseCase.execute({
      programId: req.params.id,
      userId: req.auth?.userId,
      includeUnpublished: false,
    });
    res.status(HttpStatus.OK).json({ data });
  };

  getLessonPlayback = async (req: Request, res: Response): Promise<void> => {
    if (!req.auth) throw new UnauthorizedError();
    const data = await this.getLessonPlaybackUseCase.execute({
      lessonId: req.params.id,
      userId: req.auth.userId,
      userRole: req.auth.role,
    });
    res.status(HttpStatus.OK).json({ data });
  };

  // ---- Admin Program Endpoints ----

  adminListPrograms = async (req: Request, res: Response): Promise<void> => {
    const programs = await this.listProgramsUseCase.execute({
      tenantId: req.auth?.tenantId,
      publishedOnly: false,
    });
    res.status(HttpStatus.OK).json({ data: programs.map((p) => p.toJSON()) });
  };

  adminGetProgramDetail = async (req: Request, res: Response): Promise<void> => {
    const data = await this.getCurriculumUseCase.execute({
      programId: req.params.id,
      userId: req.auth?.userId,
      includeUnpublished: true,
    });
    res.status(HttpStatus.OK).json({ data });
  };

  createProgram = async (req: Request, res: Response): Promise<void> => {
    if (!req.auth) throw new UnauthorizedError();
    const program = await this.createProgramUseCase.execute({
      ...req.body,
      tenantId: req.auth.tenantId,
    });
    res.status(HttpStatus.CREATED).json({ data: program.toJSON() });
  };

  updateProgram = async (req: Request, res: Response): Promise<void> => {
    const program = await this.updateProgramUseCase.execute(req.params.id, req.body);
    res.status(HttpStatus.OK).json({ data: program.toJSON() });
  };

  deleteProgram = async (req: Request, res: Response): Promise<void> => {
    await this.deleteProgramUseCase.execute(req.params.id);
    res.status(HttpStatus.NO_CONTENT).send();
  };

  // ---- Admin Module Endpoints ----

  createModule = async (req: Request, res: Response): Promise<void> => {
    const mod = await this.createModuleUseCase.execute({
      programId: req.params.programId,
      ...req.body,
    });
    res.status(HttpStatus.CREATED).json({ data: mod.toJSON() });
  };

  updateModule = async (req: Request, res: Response): Promise<void> => {
    const mod = await this.updateModuleUseCase.execute(req.params.id, req.body);
    res.status(HttpStatus.OK).json({ data: mod.toJSON() });
  };

  deleteModule = async (req: Request, res: Response): Promise<void> => {
    await this.deleteModuleUseCase.execute(req.params.id);
    res.status(HttpStatus.NO_CONTENT).send();
  };

  // ---- Admin Lesson & Resource Endpoints ----

  createLesson = async (req: Request, res: Response): Promise<void> => {
    const lesson = await this.createLessonUseCase.execute({
      moduleId: req.params.moduleId,
      ...req.body,
    });
    res.status(HttpStatus.CREATED).json({ data: lesson.toJSON() });
  };

  updateLesson = async (req: Request, res: Response): Promise<void> => {
    const lesson = await this.updateLessonUseCase.execute(req.params.id, req.body);
    res.status(HttpStatus.OK).json({ data: lesson.toJSON() });
  };

  deleteLesson = async (req: Request, res: Response): Promise<void> => {
    await this.deleteLessonUseCase.execute(req.params.id);
    res.status(HttpStatus.NO_CONTENT).send();
  };

  attachResource = async (req: Request, res: Response): Promise<void> => {
    const resource = await this.attachResourceUseCase.execute({
      lessonId: req.params.lessonId,
      ...req.body,
    });
    res.status(HttpStatus.CREATED).json({ data: resource.toJSON() });
  };

  deleteResource = async (req: Request, res: Response): Promise<void> => {
    await this.deleteResourceUseCase.execute(req.params.resourceId);
    res.status(HttpStatus.NO_CONTENT).send();
  };
}
