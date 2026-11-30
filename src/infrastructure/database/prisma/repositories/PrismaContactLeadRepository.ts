import { PrismaClient, ContactLead as PrismaContactLead } from '@prisma/client';
import { ContactLead } from '@domain/entities/ContactLead.entity';
import { IContactLeadRepository } from '@domain/repositories/IContactLeadRepository';

export class PrismaContactLeadRepository implements IContactLeadRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(lead: ContactLead): Promise<ContactLead> {
    const row = await this.prisma.contactLead.create({
      data: {
        id: lead.id,
        type: lead.type,
        name: lead.name,
        email: lead.email,
        subject: lead.subject,
        message: lead.message,
      },
    });
    return this.toDomain(row);
  }

  async findAll(): Promise<ContactLead[]> {
    const rows = await this.prisma.contactLead.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return rows.map((r) => this.toDomain(r));
  }

  private toDomain(row: PrismaContactLead): ContactLead {
    return ContactLead.fromPersistence({
      id: row.id,
      type: row.type,
      name: row.name,
      email: row.email,
      subject: row.subject,
      message: row.message,
      createdAt: row.createdAt,
    });
  }
}
