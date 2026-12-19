import { ModuleMetadata, Type } from '@nestjs/common';
import { StripeWebhookHandler } from './webhook-handler.interface';
import { WebhookIdempotencyStore } from './webhook-idempotency.interface';

export interface CashierWebhookModuleOptions {
    /** HTTP path segment(s), default `stripe/webhook`. */
    path?: string;
    /** Handler classes registered as providers. */
    handlers?: Type<StripeWebhookHandler>[];
    /** Modules that export providers required by `handlers` (e.g. app services). */
    imports?: ModuleMetadata['imports'];
    /** Custom idempotency store; defaults to in-memory (dev/test only). */
    idempotencyStore?: Type<WebhookIdempotencyStore>;
}