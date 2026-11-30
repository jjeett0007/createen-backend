import { v4 as uuidv4 } from 'uuid';
import { Program } from '@domain/entities/Program.entity';
import { IProgramRepository } from '@domain/repositories/IProgramRepository';
import { ConflictError, ValidationError } from '@domain/errors/DomainError';
import { CreateProgramDTO } from '@application/dtos/Course.dto';

export class CreateProgramUseCase {
  constructor(
    private readonly programRepository: IProgramRepository,
    private readonly supportedCurrencies: string[],
  ) {}

  async execute(input: CreateProgramDTO): Promise<Program> {
    const currency = input.currency.toUpperCase();
    if (this.supportedCurrencies.length > 0 && !this.supportedCurrencies.includes(currency)) {
      throw new ValidationError(`Unsupported currency "${currency}"`);
    }

    const existing = await this.programRepository.findBySlug(input.slug);
    if (existing) {
      throw new ConflictError(`A program with slug "${input.slug}" already exists`);
    }

    const program = Program.create({
      id: uuidv4(),
      tenantId: input.tenantId,
      title: input.title,
      slug: input.slug,
      subtitle: input.subtitle,
      description: input.description,
      thumbnailAssetId: input.thumbnailAssetId,
      priceCents: input.priceCents,
      currency,
      isPublished: input.isPublished,
      isFlagship: input.isFlagship,
    });

    return this.programRepository.create(program);
  }
}
