import { Request, Response } from 'express';
import { HttpStatus } from '@shared/constants/httpStatus';
import { GetPublicProgramsUseCase } from '@application/use-cases/public/GetPublicPrograms.usecase';
import { GetPublicProgramBySlugUseCase } from '@application/use-cases/public/GetPublicProgramBySlug.usecase';
import { SubmitContactLeadUseCase } from '@application/use-cases/public/SubmitContactLead.usecase';
import { ListContactLeadsUseCase } from '@application/use-cases/public/ListContactLeads.usecase';

export class PublicController {
  constructor(
    private readonly getPublicPrograms: GetPublicProgramsUseCase,
    private readonly getPublicProgramBySlug: GetPublicProgramBySlugUseCase,
    private readonly submitContactLead: SubmitContactLeadUseCase,
    private readonly listContactLeads: ListContactLeadsUseCase,
  ) {}

  listPrograms = async (req: Request, res: Response): Promise<void> => {
    const tenantId = req.query.tenantId as string | undefined;
    const programs = await this.getPublicPrograms.execute(tenantId);
    res.status(HttpStatus.OK).json({ data: programs.map((p) => p.toJSON()) });
  };

  getProgramBySlug = async (req: Request, res: Response): Promise<void> => {
    const data = await this.getPublicProgramBySlug.execute(req.params.slug);
    res.status(HttpStatus.OK).json({ data });
  };

  submitContact = async (req: Request, res: Response): Promise<void> => {
    const lead = await this.submitContactLead.execute({
      type: 'contact',
      ...req.body,
    });
    res.status(HttpStatus.CREATED).json({ data: lead.toJSON() });
  };

  subscribeNewsletter = async (req: Request, res: Response): Promise<void> => {
    const lead = await this.submitContactLead.execute({
      type: 'newsletter',
      ...req.body,
    });
    res.status(HttpStatus.CREATED).json({ data: lead.toJSON() });
  };

  adminListLeads = async (_req: Request, res: Response): Promise<void> => {
    const leads = await this.listContactLeads.execute();
    res.status(HttpStatus.OK).json({ data: leads.map((l) => l.toJSON()) });
  };
}
