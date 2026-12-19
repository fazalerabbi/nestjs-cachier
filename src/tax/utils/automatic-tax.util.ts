import Stripe from 'stripe';

export function subscriptionAutomaticTax(enabled = true): Pick<Stripe.SubscriptionCreateParams, 'automatic_tax'> {
    return {
        automatic_tax: { enabled },
    };
}

export function customerTaxIdParams(
    type: Stripe.TaxIdCreateParams.Type,
    value: string,
): Stripe.TaxIdCreateParams {
    return { type, value };
}