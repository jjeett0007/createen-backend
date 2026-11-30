import { SESClient, SendRawEmailCommand } from '@aws-sdk/client-ses';
import MailComposer from 'nodemailer/lib/mail-composer';
import { IEmailSender, RawEmailPayload } from '@application/interfaces/IEmailService';

export interface AwsSesConfig {
  region: string;
  accessKeyId: string;
  secretAccessKey: string;
}

export class AwsSesEmailSender implements IEmailSender {
  private readonly client: SESClient | null;

  constructor(private readonly config: AwsSesConfig) {
    this.client = this.isConfigured()
      ? new SESClient({
          region: config.region,
          credentials: {
            accessKeyId: config.accessKeyId,
            secretAccessKey: config.secretAccessKey,
          },
        })
      : null;
  }

  isConfigured(): boolean {
    return Boolean(
      this.config.region && this.config.accessKeyId && this.config.secretAccessKey,
    );
  }

  async sendMail(payload: RawEmailPayload): Promise<void> {
    if (!this.client) {
      throw new Error('AWS SES credentials are not configured');
    }

    const from = payload.from.name
      ? `"${payload.from.name}" <${payload.from.address}>`
      : payload.from.address;

    const composer = new MailComposer({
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

    const rawBuffer = await composer.compile().build();
    await this.client.send(
      new SendRawEmailCommand({
        RawMessage: { Data: rawBuffer },
      }),
    );
  }
}
