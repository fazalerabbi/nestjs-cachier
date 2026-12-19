import { Inject, Injectable, Optional } from '@nestjs/common';
import Stripe from 'stripe';
import { StripeWebhookHandler } from '../interfaces/webhook-handler.interface';
import { WebhookIdempotencyStore } from '../interfaces/webhook-idempotency.interface';
import { WEBHOOK_HANDLER, WEBHOOK_IDEMPOTENCY_STORE } from '../tokens/webhook.tokens';
import { eventTypeMatches } from '../utils/event-type-matcher.util';

@Injectable()
export class WebhookDispatcherService {
    private readonly handlers: StripeWebhookHandler[];

    constructor(
        @Optional() @Inject(WEBHOOK_HANDLER) handlers: StripeWebhookHandler | StripeWebhookHandler[] | undefined,
        @Inject(WEBHOOK_IDEMPOTENCY_STORE) private readonly idempotency: WebhookIdempotencyStore,
    ) {
        if (!handlers) {
            this.handlers = [];
        } else if (Array.isArray(handlers)) {
            this.handlers = handlers;
        } else {
            this.handlers = [handlers];
        }
    }

    async dispatch(event: Stripe.Event): Promise<void> {
        if (await this.idempotency.hasProcessed(event.id)) {
            return;
        }

        const matched = this.handlers.filter((handler) =>
            handler.eventTypes.some((pattern) => eventTypeMatches(pattern, event.type)),
        );

        for (const handler of matched) {
            await handler.handle(event);
        }

        await this.idempotency.markProcessed(event.id);
    }
}