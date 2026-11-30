import { ContactLead } from '@domain/entities/ContactLead.entity';
import { IContactLeadRepository } from '@domain/repositories/IContactLeadRepository';

export class InMemoryContactLeadRepository implements IContactLeadRepository {
  private readonly leads = new Map<string, ContactLead>();

  async create(lead: ContactLead): Promise<ContactLead> {
    this.leads.set(lead.id, lead);
    return lead;
  }

  async findAll(): Promise<ContactLead[]> {
    return Array.from(this.leads.values()).sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
    );
  }
}
