import { Injectable } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import Stripe from 'stripe';
import { NestjsCashierModule } from '../nestjs-cashier.module';
import { CashierWebhookModule } from './cashier-webhook.module';
import { StripeWebhookHandler } from './interfaces/webhook-handler.interface';
import { WebhookDispatcherService } from './services/webhook-dispatcher.service';
import { createCashierWebhookController } from './controllers/cashier-webhook.controller';

@Injectable()
class TestSubscriptionWebhookHandler implements StripeWebhookHandler {
    readonly eventTypes = ['customer.subscription.*'];
    public handled: Stripe.Event[] = [];

    async handle(event: Stripe.Event): Promise<void> {
        this.handled.push(event);
    }
}

describe('CashierWebhookModule', () => {
    it('registers handlers and dispatches events', async () => {
        const moduleRef = await Test.createTestingModule({
            imports: [
                NestjsCashierModule.forRoot({
                    secret: 'sk_test',
                    webhookSecret: 'whsec_module_test',
                }),
                CashierWebhookModule.register({
                    handlers: [TestSubscriptionWebhookHandler],
                }),
            ],
        }).compile();

        const handler = moduleRef.get(TestSubscriptionWebhookHandler);
        const dispatcher = moduleRef.get(WebhookDispatcherService);

        await dispatcher.dispatch({
            id: 'evt_module',
            object: 'event',
            type: 'customer.subscription.deleted',
        } as Stripe.Event);

        expect(handler.handled).toHaveLength(1);
    });

    it('creates a controller for a custom path', () => {
        const Controller = createCashierWebhookController('webhooks/stripe');
        expect(Controller).toBeDefined();
    });

    it('wires WebhookService with module config', () => {
        const moduleRef = Test.createTestingModule({
            imports: [
                NestjsCashierModule.forRoot({
                    secret: 'sk_test',
                    webhookSecret: 'whsec_x',
                }),
                CashierWebhookModule.register(),
            ],
        }).compile();

        return expect(moduleRef).resolves.toBeDefined();
    });
});