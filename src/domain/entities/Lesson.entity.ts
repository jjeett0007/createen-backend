export interface LessonProps {
  id: string;
  moduleId: string;
  title: string;
  slug: string;
  description: string | null;
  contentText: string | null;
  videoAssetId: string | null;
  durationSeconds: number | null;
  sortOrder: number;
  isFreePreview: boolean;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class Lesson {
  private constructor(private props: LessonProps) {}

  static create(
    props: Omit<
      LessonProps,
      | 'createdAt'
      | 'updatedAt'
      | 'description'
      | 'contentText'
      | 'videoAssetId'
      | 'durationSeconds'
      | 'isFreePreview'
      | 'isPublished'
    > & {
      description?: string | null;
      contentText?: string | null;
      videoAssetId?: string | null;
      durationSeconds?: number | null;
      isFreePreview?: boolean;
      isPublished?: boolean;
    },
  ): Lesson {
    const now = new Date();
    return new Lesson({
      ...props,
      description: props.description ?? null,
      contentText: props.contentText ?? null,
      videoAssetId: props.videoAssetId ?? null,
      durationSeconds: props.durationSeconds ?? null,
      isFreePreview: props.isFreePreview ?? false,
      isPublished: props.isPublished ?? true,
      createdAt: now,
      updatedAt: now,
    });
  }

  static fromPersistence(props: LessonProps): Lesson {
    return new Lesson(props);
  }

  get id(): string { return this.props.id; }
  get moduleId(): string { return this.props.moduleId; }
  get title(): string { return this.props.title; }
  get slug(): string { return this.props.slug; }
  get description(): string | null { return this.props.description; }
  get contentText(): string | null { return this.props.contentText; }
  get videoAssetId(): string | null { return this.props.videoAssetId; }
  get durationSeconds(): number | null { return this.props.durationSeconds; }
  get sortOrder(): number { return this.props.sortOrder; }
  get isFreePreview(): boolean { return this.props.isFreePreview; }
  get isPublished(): boolean { return this.props.isPublished; }
  get createdAt(): Date { return this.props.createdAt; }
  get updatedAt(): Date { return this.props.updatedAt; }

  updateDetails(patch: {
    title?: string;
    slug?: string;
    description?: string | null;
    contentText?: string | null;
    videoAssetId?: string | null;
    durationSeconds?: number | null;
    sortOrder?: number;
    isFreePreview?: boolean;
    isPublished?: boolean;
  }): void {
    if (patch.title !== undefined) this.props.title = patch.title;
    if (patch.slug !== undefined) this.props.slug = patch.slug;
    if (patch.description !== undefined) this.props.description = patch.description;
    if (patch.contentText !== undefined) this.props.contentText = patch.contentText;
    if (patch.videoAssetId !== undefined) this.props.videoAssetId = patch.videoAssetId;
    if (patch.durationSeconds !== undefined) this.props.durationSeconds = patch.durationSeconds;
    if (patch.sortOrder !== undefined) this.props.sortOrder = patch.sortOrder;
    if (patch.isFreePreview !== undefined) this.props.isFreePreview = patch.isFreePreview;
    if (patch.isPublished !== undefined) this.props.isPublished = patch.isPublished;
    this.props.updatedAt = new Date();
  }

  toJSON() {
    return { ...this.props };
  }
}

export interface LessonResourceProps {
  id: string;
  lessonId: string;
  mediaAssetId: string;
  title: string;
  sortOrder: number;
  createdAt: Date;
}

export class LessonResource {
  private constructor(private props: LessonResourceProps) {}

  static create(props: Omit<LessonResourceProps, 'createdAt'>): LessonResource {
    return new LessonResource({ ...props, createdAt: new Date() });
  }

  static fromPersistence(props: LessonResourceProps): LessonResource {
    return new LessonResource(props);
  }

  get id(): string { return this.props.id; }
  get lessonId(): string { return this.props.lessonId; }
  get mediaAssetId(): string { return this.props.mediaAssetId; }
  get title(): string { return this.props.title; }
  get sortOrder(): number { return this.props.sortOrder; }
  get createdAt(): Date { return this.props.createdAt; }

  toJSON() {
    return { ...this.props };
  }
}
