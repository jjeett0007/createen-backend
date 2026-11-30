export interface ModuleProps {
  id: string;
  programId: string;
  title: string;
  description: string | null;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

export class Module {
  private constructor(private props: ModuleProps) {}

  static create(
    props: Omit<ModuleProps, 'createdAt' | 'updatedAt' | 'description'> & {
      description?: string | null;
    },
  ): Module {
    const now = new Date();
    return new Module({
      ...props,
      description: props.description ?? null,
      createdAt: now,
      updatedAt: now,
    });
  }

  static fromPersistence(props: ModuleProps): Module {
    return new Module(props);
  }

  get id(): string { return this.props.id; }
  get programId(): string { return this.props.programId; }
  get title(): string { return this.props.title; }
  get description(): string | null { return this.props.description; }
  get sortOrder(): number { return this.props.sortOrder; }
  get createdAt(): Date { return this.props.createdAt; }
  get updatedAt(): Date { return this.props.updatedAt; }

  updateDetails(patch: { title?: string; description?: string | null; sortOrder?: number }): void {
    if (patch.title !== undefined) this.props.title = patch.title;
    if (patch.description !== undefined) this.props.description = patch.description;
    if (patch.sortOrder !== undefined) this.props.sortOrder = patch.sortOrder;
    this.props.updatedAt = new Date();
  }

  toJSON() {
    return { ...this.props };
  }
}
