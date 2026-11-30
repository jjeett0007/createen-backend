export interface LessonProgressProps {
  id: string;
  userId: string;
  lessonId: string;
  watchedSeconds: number;
  isCompleted: boolean;
  completedAt: Date | null;
  lastAccessedAt: Date;
  updatedAt: Date;
}

export class LessonProgress {
  private constructor(private props: LessonProgressProps) {}

  static create(
    props: Omit<LessonProgressProps, 'completedAt' | 'lastAccessedAt' | 'updatedAt' | 'watchedSeconds' | 'isCompleted'> & {
      watchedSeconds?: number;
      isCompleted?: boolean;
    },
  ): LessonProgress {
    const now = new Date();
    const isCompleted = props.isCompleted ?? false;
    return new LessonProgress({
      ...props,
      watchedSeconds: props.watchedSeconds ?? 0,
      isCompleted,
      completedAt: isCompleted ? now : null,
      lastAccessedAt: now,
      updatedAt: now,
    });
  }

  static fromPersistence(props: LessonProgressProps): LessonProgress {
    return new LessonProgress(props);
  }

  get id(): string { return this.props.id; }
  get userId(): string { return this.props.userId; }
  get lessonId(): string { return this.props.lessonId; }
  get watchedSeconds(): number { return this.props.watchedSeconds; }
  get isCompleted(): boolean { return this.props.isCompleted; }
  get completedAt(): Date | null { return this.props.completedAt; }
  get lastAccessedAt(): Date { return this.props.lastAccessedAt; }
  get updatedAt(): Date { return this.props.updatedAt; }

  updateProgress(watchedSeconds?: number, markCompleted?: boolean): void {
    const now = new Date();
    if (watchedSeconds !== undefined && watchedSeconds >= 0) {
      this.props.watchedSeconds = Math.max(this.props.watchedSeconds, watchedSeconds);
    }
    if (markCompleted) {
      this.props.isCompleted = true;
      this.props.completedAt = this.props.completedAt ?? now;
    }
    this.props.lastAccessedAt = now;
    this.props.updatedAt = now;
  }

  toJSON() {
    return { ...this.props };
  }
}
