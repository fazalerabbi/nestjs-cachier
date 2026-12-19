import Stripe from 'stripe';
import { WebhookDispatcherService } from './webhook-dispatcher.service';
import { InMemoryWebhookIdempotencyStore } from './in-memory-webhook-idempotency.store';
import { StripeWebhookHandler } from '../interfaces/webhook-handler.interface';

describe('WebhookDispatcherService', () => {
    const event = {
        id: 'evt_dispatch',
        object: 'event',
        type: 'invoice.paid',
    } as Stripe.Event;

    it('dispatches to handlers matching event type patterns', async () => {
        const handle = jest.fn();
        const handlers: StripeWebhookHandler[] = [
            {
                eventTypes: ['invoice.*'],
                handle,
            },
            {
                eventTypes: ['customer.*'],
                handle: jest.fn(),
            },
        ];

        const dispatcher = new WebhookDispatcherService(handlers, new InMemoryWebhookIdempotencyStore());
        await dispatcher.dispatch(event);

        expect(handle).toHaveBeenCalledWith(event);
    });

    it('skips duplicate event ids', async () => {
        const handle = jest.fn();
        const handlers: StripeWebhookHandler[] = [{ eventTypes: ['invoice.*'], handle }];
        const idempotency = new InMemoryWebhookIdempotencyStore();
        const dispatcher = new WebhookDispatcherService(handlers, idempotency);

        await dispatcher.dispatch(event);
        await dispatcher.dispatch(event);

        expect(handle).toHaveBeenCalledTimes(1);
    });
});