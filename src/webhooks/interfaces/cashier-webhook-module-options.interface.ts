import { Type } from '@nestjs/common';
import { StripeWebhookHandler } from './webhook-handler.interface';
import { WebhookIdempotencyStore } from './webhook-idempotency.interface';

export interface CashierWebhookModuleOptions {
    /** HTTP path segment(s), default `stripe/webhook`. */
    path?: string;
    /** Handler classes registered as providers. */
    handlers?: Type<StripeWebhookHandler>[];
    /** Custom idempotency store; defaults to in-memory (dev/test only). */
    idempotencyStore?: Type<WebhookIdempotencyStore>;
}