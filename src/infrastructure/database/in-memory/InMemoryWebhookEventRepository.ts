import { WebhookEvent } from '@domain/entities/WebhookEvent.entity';
import { IWebhookEventRepository } from '@domain/repositories/IWebhookEventRepository';

export class InMemoryWebhookEventRepository implements IWebhookEventRepository {
  private readonly events = new Map<string, WebhookEvent>();

  async findByEventId(eventId: string): Promise<WebhookEvent | null> {
    for (const evt of this.events.values()) {
      if (evt.eventId === eventId) return evt;
    }
    return null;
  }

  async create(event: WebhookEvent): Promise<WebhookEvent> {
    this.events.set(event.id, event);
    return event;
  }
}
