export interface CertificateProps {
  id: string;
  userId: string;
  programId: string;
  enrollmentId: string;
  verificationCode: string;
  mediaAssetId: string;
  issuedAt: Date;
  createdAt: Date;
}

export class Certificate {
  private constructor(private props: CertificateProps) {}

  static create(
    props: Omit<CertificateProps, 'issuedAt' | 'createdAt'>,
  ): Certificate {
    const now = new Date();
    return new Certificate({ ...props, issuedAt: now, createdAt: now });
  }

  static fromPersistence(props: CertificateProps): Certificate {
    return new Certificate(props);
  }

  get id(): string { return this.props.id; }
  get userId(): string { return this.props.userId; }
  get programId(): string { return this.props.programId; }
  get enrollmentId(): string { return this.props.enrollmentId; }
  get verificationCode(): string { return this.props.verificationCode; }
  get mediaAssetId(): string { return this.props.mediaAssetId; }
  get issuedAt(): Date { return this.props.issuedAt; }
  get createdAt(): Date { return this.props.createdAt; }

  toJSON() {
    return { ...this.props };
  }
}
