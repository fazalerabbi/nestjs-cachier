import { DynamicModule, Module, Provider, Type } from '@nestjs/common';
import { CashierWebhookModuleOptions } from './interfaces/cashier-webhook-module-options.interface';
import { StripeWebhookHandler } from './interfaces/webhook-handler.interface';
import { WebhookIdempotencyStore } from './interfaces/webhook-idempotency.interface';
import { createCashierWebhookController } from './controllers/cashier-webhook.controller';
import { InMemoryWebhookIdempotencyStore } from './services/in-memory-webhook-idempotency.store';
import { WebhookDispatcherService } from './services/webhook-dispatcher.service';
import { WebhookService } from './services/webhook.service';
import {
    CASHIER_WEBHOOK_OPTIONS,
    WEBHOOK_HANDLER,
    WEBHOOK_IDEMPOTENCY_STORE,
} from './tokens/webhook.tokens';

@Module({})
export class CashierWebhookModule {
    /**
     * Register webhook HTTP endpoint and handlers.
     * Import `NestjsCashierModule` in the same app (provides `ConfigService`, `STRIPE_CLIENT`, `webhookSecret`).
     */
    static register(options: CashierWebhookModuleOptions = {}): DynamicModule {
        const path = options.path ?? 'stripe/webhook';
        const WebhookController = createCashierWebhookController(path);

        const providers: Provider[] = [
            { provide: CASHIER_WEBHOOK_OPTIONS, useValue: options },
            WebhookService,
            WebhookDispatcherService,
            {
                provide: WEBHOOK_IDEMPOTENCY_STORE,
                useClass: options.idempotencyStore ?? InMemoryWebhookIdempotencyStore,
            },
            ...this.handlerProviders(options.handlers ?? []),
        ];

        return {
            module: CashierWebhookModule,
            imports: options.imports ?? [],
            controllers: [WebhookController],
            providers,
            exports: [WebhookService, WebhookDispatcherService],
        };
    }

    private static handlerProviders(handlers: Type<StripeWebhookHandler>[]): Provider[] {
        return handlers.flatMap((handler) => [
            handler,
            { provide: WEBHOOK_HANDLER, useExisting: handler },
        ]);
    }
}