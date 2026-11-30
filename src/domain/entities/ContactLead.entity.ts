export type ContactLeadType = 'contact' | 'newsletter';

export interface ContactLeadProps {
  id: string;
  type: ContactLeadType;
  name: string | null;
  email: string;
  subject: string | null;
  message: string | null;
  createdAt: Date;
}

export class ContactLead {
  private constructor(private props: ContactLeadProps) {}

  static create(
    props: Omit<ContactLeadProps, 'createdAt' | 'name' | 'subject' | 'message'> & {
      name?: string | null;
      subject?: string | null;
      message?: string | null;
    },
  ): ContactLead {
    return new ContactLead({
      ...props,
      name: props.name ?? null,
      subject: props.subject ?? null,
      message: props.message ?? null,
      createdAt: new Date(),
    });
  }

  static fromPersistence(props: ContactLeadProps): ContactLead {
    return new ContactLead(props);
  }

  get id(): string { return this.props.id; }
  get type(): ContactLeadType { return this.props.type; }
  get name(): string | null { return this.props.name; }
  get email(): string { return this.props.email; }
  get subject(): string | null { return this.props.subject; }
  get message(): string | null { return this.props.message; }
  get createdAt(): Date { return this.props.createdAt; }

  toJSON() {
    return { ...this.props };
  }
}
