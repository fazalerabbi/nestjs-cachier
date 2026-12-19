import Stripe from 'stripe';

/**
 * Per-request Stripe options, including Connect `stripeAccount` for direct charges.
 * When omitted, the module's `connectAccountId` (if configured) is applied for connect-scoped services.
 */
export type CashierRequestOptions = Stripe.RequestOptions;