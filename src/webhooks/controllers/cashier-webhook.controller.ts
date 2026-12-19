import { BadRequestException, Controller, Headers, Post, Req, Type } from '@nestjs/common';
import { RawBodyRequest } from '../interfaces/raw-body-request.interface';
import { WebhookDispatcherService } from '../services/webhook-dispatcher.service';
import { WebhookService } from '../services/webhook.service';

export abstract class CashierWebhookControllerBase {
    constructor(
        protected readonly webhookService: WebhookService,
        protected readonly dispatcher: WebhookDispatcherService,
    ) {}

    async handleWebhook(signature: string | undefined, req: RawBodyRequest): Promise<{ received: true }> {
        const rawBody = req.rawBody;
        if (!rawBody || rawBody.length === 0) {
            throw new BadRequestException(
                'Missing raw request body. Enable raw body capture (NestFactory.create(..., { rawBody: true })).',
            );
        }

        const event = this.webhookService.constructEvent(rawBody, signature);
        await this.dispatcher.dispatch(event);

        return { received: true };
    }
}

export function createCashierWebhookController(path: string): Type<CashierWebhookControllerBase> {
    @Controller(path)
    class CashierWebhookController extends CashierWebhookControllerBase {
        constructor(webhookService: WebhookService, dispatcher: WebhookDispatcherService) {
            super(webhookService, dispatcher);
        }

        @Post()
        handle(
            @Headers('stripe-signature') signature: string | undefined,
            @Req() req: RawBodyRequest,
        ): Promise<{ received: true }> {
            return this.handleWebhook(signature, req);
        }
    }

    return CashierWebhookController;
}