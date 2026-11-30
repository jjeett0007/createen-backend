import { EmailAttachment } from '@domain/entities/EmailOutbox.entity';

export interface EmailFrom {
  name?: string;
  address: string;
}

export interface RawEmailPayload {
  from: EmailFrom;
  to: string;
  subject: string;
  html: string;
  text: string;
  attachments?: EmailAttachment[];
}

/**
 * Low-level mail transport adapter (Nodemailer SMTP, AWS SES, or Noop).
 * Returns whether credentials are active; worker leaves emails queued
 * when isConfigured() is false.
 */
export interface IEmailSender {
  isConfigured(): boolean;
  sendMail(payload: RawEmailPayload): Promise<void>;
}

export interface TemplatedEmailInput {
  from?: EmailFrom;
  to: string;
  attachments?: EmailAttachment[];
}

/**
 * High-level email port used by application use cases.
 * Programmatic `from` overrides are supported on every send.
 */
export interface IEmailService {
  sendRaw(input: {
    from: EmailFrom;
    to: string;
    subject: string;
    template: string;
    payload: Record<string, unknown>;
    html: string;
    text: string;
    attachments?: EmailAttachment[];
  }): Promise<void>;

  sendWelcomeEmail(to: string, name: string, from?: EmailFrom): Promise<void>;
  sendVerificationEmail(
    input: TemplatedEmailInput & { name: string; verificationUrl: string },
  ): Promise<void>;
  sendLoginNotification(
    input: TemplatedEmailInput & { name: string; loginAt: Date; ipAddress?: string },
  ): Promise<void>;
  sendPasswordResetEmail(
    input: TemplatedEmailInput & { name: string; resetUrl: string },
  ): Promise<void>;
  sendPurchaseReceiptEmail(
    input: TemplatedEmailInput & {
      name: string;
      programTitle: string;
      amountFormatted: string;
      receiptId: string;
    },
  ): Promise<void>;
  sendCourseCompletionEmail(
    input: TemplatedEmailInput & { name: string; programTitle: string },
  ): Promise<void>;
  sendCertificateEmail(
    input: TemplatedEmailInput & {
      name: string;
      programTitle: string;
      verificationCode: string;
      downloadUrl: string;
    },
  ): Promise<void>;
  sendCourseUpdateNotification(
    input: TemplatedEmailInput & { name: string; programTitle: string; summary: string },
  ): Promise<void>;
  sendNewCourseAlert(
    input: TemplatedEmailInput & { name: string; programTitle: string; programUrl: string },
  ): Promise<void>;
}
