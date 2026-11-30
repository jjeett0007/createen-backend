import nodemailer, { Transporter } from 'nodemailer';
import { IEmailSender, RawEmailPayload } from '@application/interfaces/IEmailService';

export interface SmtpConfig {
  host: string;
  port: number;
  secure: boolean;
  username: string;
  password: string;
}

export class NodemailerSmtpSender implements IEmailSender {
  private readonly transporter: Transporter | null;

  constructor(private readonly config: SmtpConfig) {
    this.transporter = this.isConfigured()
      ? nodemailer.createTransport({
          host: config.host,
          port: config.port,
          secure: config.secure,
          auth: {
            user: config.username,
            pass: config.password,
          },
        })
      : null;
  }

  isConfigured(): boolean {
    return Boolean(
      this.config.host &&
        this.config.port > 0 &&
        this.config.username &&
        this.config.password,
    );
  }

  async sendMail(payload: RawEmailPayload): Promise<void> {
    if (!this.transporter) {
      throw new Error('SMTP credentials are not configured');
    }

    const from = payload.from.name
      ? `"${payload.from.name}" <${payload.from.address}>`
      : payload.from.address;

    await this.transporter.sendMail({
      from,
      to: payload.to,
      subject: payload.subject,
      html: payload.html,
      text: payload.text,
      attachments: payload.attachments?.map((att) => ({
        filename: att.filename,
        contentType: att.contentType,
        content: Buffer.from(att.contentBase64, 'base64'),
      })),
    });
  }
}
