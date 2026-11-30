import { WebhookEvent } from '@domain/entities/WebhookEvent.entity';

export interface IWebhookEventRepository {
  findByEventId(eventId: string): Promise<WebhookEvent | null>;
  create(event: WebhookEvent): Promise<WebhookEvent>;
}
