import Stripe from 'stripe';

export interface StripeWebhookHandler {
    /**
     * Event type patterns, e.g. `customer.subscription.updated` or `invoice.*`.
     */
    readonly eventTypes: string[];

    handle(event: Stripe.Event): Promise<void> | void;
}