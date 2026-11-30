export type EnrollmentStatus = 'active' | 'revoked' | 'completed';

export interface EnrollmentProps {
  id: string;
  userId: string;
  programId: string;
  purchaseId: string | null;
  status: EnrollmentStatus;
  enrolledAt: Date;
  completedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export class Enrollment {
  private constructor(private props: EnrollmentProps) {}

  static create(
    props: Omit<EnrollmentProps, 'status' | 'enrolledAt' | 'completedAt' | 'createdAt' | 'updatedAt' | 'purchaseId'> & {
      purchaseId?: string | null;
      status?: EnrollmentStatus;
    },
  ): Enrollment {
    const now = new Date();
    return new Enrollment({
      ...props,
      purchaseId: props.purchaseId ?? null,
      status: props.status ?? 'active',
      enrolledAt: now,
      completedAt: null,
      createdAt: now,
      updatedAt: now,
    });
  }

  static fromPersistence(props: EnrollmentProps): Enrollment {
    return new Enrollment(props);
  }

  get id(): string { return this.props.id; }
  get userId(): string { return this.props.userId; }
  get programId(): string { return this.props.programId; }
  get purchaseId(): string | null { return this.props.purchaseId; }
  get status(): EnrollmentStatus { return this.props.status; }
  get enrolledAt(): Date { return this.props.enrolledAt; }
  get completedAt(): Date | null { return this.props.completedAt; }
  get createdAt(): Date { return this.props.createdAt; }
  get updatedAt(): Date { return this.props.updatedAt; }

  hasAccess(): boolean {
    return this.props.status === 'active' || this.props.status === 'completed';
  }

  markCompleted(at: Date = new Date()): void {
    this.props.status = 'completed';
    this.props.completedAt = this.props.completedAt ?? at;
    this.props.updatedAt = at;
  }

  revoke(): void {
    this.props.status = 'revoked';
    this.props.updatedAt = new Date();
  }

  activate(purchaseId?: string | null): void {
    this.props.status = 'active';
    if (purchaseId !== undefined) this.props.purchaseId = purchaseId;
    this.props.updatedAt = new Date();
  }

  toJSON() {
    return { ...this.props };
  }
}
