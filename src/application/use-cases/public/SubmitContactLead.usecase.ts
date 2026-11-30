import { v4 as uuidv4 } from 'uuid';
import { ContactLead } from '@domain/entities/ContactLead.entity';
import { IContactLeadRepository } from '@domain/repositories/IContactLeadRepository';
import { SubmitContactLeadDTO } from '@application/dtos/Course.dto';

export class SubmitContactLeadUseCase {
  constructor(private readonly contactLeadRepository: IContactLeadRepository) {}

  async execute(input: SubmitContactLeadDTO): Promise<ContactLead> {
    const lead = ContactLead.create({
      id: uuidv4(),
      type: input.type,
      name: input.name?.trim() ?? null,
      email: input.email.trim().toLowerCase(),
      subject: input.subject?.trim() ?? null,
      message: input.message?.trim() ?? null,
    });
    return this.contactLeadRepository.create(lead);
  }
}
