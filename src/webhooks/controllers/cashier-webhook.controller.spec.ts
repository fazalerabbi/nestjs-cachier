import { BadRequestException } from '@nestjs/common';
import Stripe from 'stripe';
import {
    CashierWebhookControllerBase,
    createCashierWebhookController,
} from './cashier-webhook.controller';
import { WebhookDispatcherService } from '../services/webhook-dispatcher.service';
import { WebhookService } from '../services/webhook.service';

describe('CashierWebhookController', () => {
    const dispatcher = { dispatch: jest.fn() };
    const webhookService = {
        constructEvent: jest.fn(),
    };

    class TestController extends CashierWebhookControllerBase {
        constructor() {
            super(webhookService as unknown as WebhookService, dispatcher as unknown as WebhookDispatcherService);
        }

        run(signature: string | undefined, rawBody: Buffer) {
            return this.handleWebhook(signature, { rawBody });
        }
    }

    beforeEach(() => {
        dispatcher.dispatch.mockReset();
        webhookService.constructEvent.mockReset();
    });

    it('requires raw body', async () => {
        const controller = new TestController();
        await expect(controller.run('sig', Buffer.alloc(0))).rejects.toThrow(BadRequestException);
    });

    it('constructs event and dispatches', async () => {
        const event = { id: 'evt_1', type: 'invoice.paid' } as Stripe.Event;
        webhookService.constructEvent.mockReturnValue(event);
        dispatcher.dispatch.mockResolvedValue(undefined);

        const controller = new TestController();
        const result = await controller.run('sig', Buffer.from('{}'));

        expect(result).toEqual({ received: true });
        expect(dispatcher.dispatch).toHaveBeenCalledWith(event);
    });

    it('createCashierWebhookController wires POST handler', async () => {
        const Controller = createCashierWebhookController('stripe/webhook');
        const instance = new Controller(
            webhookService as unknown as WebhookService,
            dispatcher as unknown as WebhookDispatcherService,
        );
        webhookService.constructEvent.mockReturnValue({ id: 'evt_2' } as Stripe.Event);

        await (instance as unknown as { handle: (s: string | undefined, r: { rawBody: Buffer }) => Promise<unknown> }).handle(
            'sig',
            { rawBody: Buffer.from('{}') },
        );
        expect(webhookService.constructEvent).toHaveBeenCalled();
    });
});