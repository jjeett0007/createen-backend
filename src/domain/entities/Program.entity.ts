export interface ProgramProps {
  id: string;
  tenantId: string;
  title: string;
  slug: string;
  subtitle: string | null;
  description: string;
  thumbnailAssetId: string | null;
  priceCents: number;
  currency: string;
  isPublished: boolean;
  isFlagship: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class Program {
  private constructor(private props: ProgramProps) {}

  static create(
    props: Omit<ProgramProps, 'createdAt' | 'updatedAt' | 'subtitle' | 'thumbnailAssetId' | 'isPublished' | 'isFlagship'> & {
      subtitle?: string | null;
      thumbnailAssetId?: string | null;
      isPublished?: boolean;
      isFlagship?: boolean;
    },
  ): Program {
    const now = new Date();
    return new Program({
      ...props,
      subtitle: props.subtitle ?? null,
      thumbnailAssetId: props.thumbnailAssetId ?? null,
      isPublished: props.isPublished ?? false,
      isFlagship: props.isFlagship ?? false,
      currency: props.currency.toUpperCase(),
      createdAt: now,
      updatedAt: now,
    });
  }

  static fromPersistence(props: ProgramProps): Program {
    return new Program(props);
  }

  get id(): string { return this.props.id; }
  get tenantId(): string { return this.props.tenantId; }
  get title(): string { return this.props.title; }
  get slug(): string { return this.props.slug; }
  get subtitle(): string | null { return this.props.subtitle; }
  get description(): string { return this.props.description; }
  get thumbnailAssetId(): string | null { return this.props.thumbnailAssetId; }
  get priceCents(): number { return this.props.priceCents; }
  get currency(): string { return this.props.currency; }
  get isPublished(): boolean { return this.props.isPublished; }
  get isFlagship(): boolean { return this.props.isFlagship; }
  get createdAt(): Date { return this.props.createdAt; }
  get updatedAt(): Date { return this.props.updatedAt; }

  updateDetails(patch: {
    title?: string;
    slug?: string;
    subtitle?: string | null;
    description?: string;
    thumbnailAssetId?: string | null;
    priceCents?: number;
    currency?: string;
    isPublished?: boolean;
    isFlagship?: boolean;
  }): void {
    if (patch.title !== undefined) this.props.title = patch.title;
    if (patch.slug !== undefined) this.props.slug = patch.slug;
    if (patch.subtitle !== undefined) this.props.subtitle = patch.subtitle;
    if (patch.description !== undefined) this.props.description = patch.description;
    if (patch.thumbnailAssetId !== undefined) this.props.thumbnailAssetId = patch.thumbnailAssetId;
    if (patch.priceCents !== undefined) this.props.priceCents = patch.priceCents;
    if (patch.currency !== undefined) this.props.currency = patch.currency.toUpperCase();
    if (patch.isPublished !== undefined) this.props.isPublished = patch.isPublished;
    if (patch.isFlagship !== undefined) this.props.isFlagship = patch.isFlagship;
    this.props.updatedAt = new Date();
  }

  toJSON() {
    return { ...this.props };
  }
}
