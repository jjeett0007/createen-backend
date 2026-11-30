import { v4 as uuidv4 } from 'uuid';
import { EmailAttachment, EmailOutbox } from '@domain/entities/EmailOutbox.entity';
import { IEmailOutboxRepository } from '@domain/repositories/IEmailOutboxRepository';
import {
  EmailFrom,
  IEmailService,
  TemplatedEmailInput,
} from '@application/interfaces/IEmailService';
import { EmailTemplateRenderer } from '@infrastructure/email/EmailTemplateRenderer';

/**
 * Outbox-backed IEmailService implementation.
 * Persists every email to the DB outbox with programmatic `from` metadata so
 * mail is never lost when SMTP credentials are absent or temporarily unavailable.
 */
export class OutboxEmailService implements IEmailService {
  constructor(
    private readonly outboxRepo: IEmailOutboxRepository,
    private readonly renderer: EmailTemplateRenderer,
    private readonly defaultFrom: EmailFrom,
    private readonly maxAttempts = 5,
  ) {}

  async sendRaw(input: {
    from: EmailFrom;
    to: string;
    subject: string;
    template: string;
    payload: Record<string, unknown>;
    html: string;
    text: string;
    attachments?: EmailAttachment[];
  }): Promise<void> {
    const entry = EmailOutbox.create({
      id: uuidv4(),
      fromName: input.from.name ?? null,
      fromAddress: input.from.address,
      toAddress: input.to,
      subject: input.subject,
      template: input.template,
      payloadJson: input.payload,
      htmlBody: input.html,
      textBody: input.text,
      attachments: input.attachments ?? [],
      maxAttempts: this.maxAttempts,
    });
    await this.outboxRepo.create(entry);
  }

  async sendWelcomeEmail(to: string, name: string, from?: EmailFrom): Promise<void> {
    const rendered = this.renderer.welcome(name);
    await this.sendRaw({
      from: from ?? this.defaultFrom,
      to,
      template: 'welcome',
      payload: { name },
      ...rendered,
    });
  }

  async sendVerificationEmail(
    input: TemplatedEmailInput & { name: string; verificationUrl: string },
  ): Promise<void> {
    const rendered = this.renderer.verification(input.name, input.verificationUrl);
    await this.sendRaw({
      from: input.from ?? this.defaultFrom,
      to: input.to,
      template: 'email_verification',
      payload: { name: input.name, verificationUrl: input.verificationUrl },
      attachments: input.attachments,
      ...rendered,
    });
  }

  async sendLoginNotification(
    input: TemplatedEmailInput & { name: string; loginAt: Date; ipAddress?: string },
  ): Promise<void> {
    const rendered = this.renderer.loginNotification(
      input.name,
      input.loginAt,
      input.ipAddress,
    );
    await this.sendRaw({
      from: input.from ?? this.defaultFrom,
      to: input.to,
      template: 'login_notification',
      payload: {
        name: input.name,
        loginAt: input.loginAt.toISOString(),
        ipAddress: input.ipAddress ?? null,
      },
      attachments: input.attachments,
      ...rendered,
    });
  }

  async sendPasswordResetEmail(
    input: TemplatedEmailInput & { name: string; resetUrl: string },
  ): Promise<void> {
    const rendered = this.renderer.passwordReset(input.name, input.resetUrl);
    await this.sendRaw({
      from: input.from ?? this.defaultFrom,
      to: input.to,
      template: 'password_reset',
      payload: { name: input.name, resetUrl: input.resetUrl },
      attachments: input.attachments,
      ...rendered,
    });
  }

  async sendPurchaseReceiptEmail(
    input: TemplatedEmailInput & {
      name: string;
      programTitle: string;
      amountFormatted: string;
      receiptId: string;
    },
  ): Promise<void> {
    const rendered = this.renderer.purchaseReceipt(input);
    await this.sendRaw({
      from: input.from ?? this.defaultFrom,
      to: input.to,
      template: 'purchase_receipt',
      payload: {
        name: input.name,
        programTitle: input.programTitle,
        amountFormatted: input.amountFormatted,
        receiptId: input.receiptId,
      },
      attachments: input.attachments,
      ...rendered,
    });
  }

  async sendCourseCompletionEmail(
    input: TemplatedEmailInput & { name: string; programTitle: string },
  ): Promise<void> {
    const rendered = this.renderer.courseCompletion(input.name, input.programTitle);
    await this.sendRaw({
      from: input.from ?? this.defaultFrom,
      to: input.to,
      template: 'course_completion',
      payload: { name: input.name, programTitle: input.programTitle },
      attachments: input.attachments,
      ...rendered,
    });
  }

  async sendCertificateEmail(
    input: TemplatedEmailInput & {
      name: string;
      programTitle: string;
      verificationCode: string;
      downloadUrl: string;
    },
  ): Promise<void> {
    const rendered = this.renderer.certificateIssued(input);
    await this.sendRaw({
      from: input.from ?? this.defaultFrom,
      to: input.to,
      template: 'certificate_issued',
      payload: {
        name: input.name,
        programTitle: input.programTitle,
        verificationCode: input.verificationCode,
        downloadUrl: input.downloadUrl,
      },
      attachments: input.attachments,
      ...rendered,
    });
  }

  async sendCourseUpdateNotification(
    input: TemplatedEmailInput & { name: string; programTitle: string; summary: string },
  ): Promise<void> {
    const rendered = this.renderer.courseUpdate(input.name, input.programTitle, input.summary);
    await this.sendRaw({
      from: input.from ?? this.defaultFrom,
      to: input.to,
      template: 'course_update',
      payload: { name: input.name, programTitle: input.programTitle, summary: input.summary },
      attachments: input.attachments,
      ...rendered,
    });
  }

  async sendNewCourseAlert(
    input: TemplatedEmailInput & { name: string; programTitle: string; programUrl: string },
  ): Promise<void> {
    const rendered = this.renderer.newCourseAlert(
      input.name,
      input.programTitle,
      input.programUrl,
    );
    await this.sendRaw({
      from: input.from ?? this.defaultFrom,
      to: input.to,
      template: 'new_course_alert',
      payload: {
        name: input.name,
        programTitle: input.programTitle,
        programUrl: input.programUrl,
      },
      attachments: input.attachments,
      ...rendered,
    });
  }
}
