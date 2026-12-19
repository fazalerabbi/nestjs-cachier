import { Injectable } from '@nestjs/common';
import { WebhookIdempotencyStore } from '../interfaces/webhook-idempotency.interface';

@Injectable()
export class InMemoryWebhookIdempotencyStore implements WebhookIdempotencyStore {
    private readonly processed = new Set<string>();

    async hasProcessed(eventId: string): Promise<boolean> {
        return this.processed.has(eventId);
    }

    async markProcessed(eventId: string): Promise<void> {
        this.processed.add(eventId);
    }
}