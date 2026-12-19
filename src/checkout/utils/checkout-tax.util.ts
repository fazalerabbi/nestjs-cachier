import Stripe from 'stripe';

export function checkoutTaxCollectionOptions(
    enableAutomaticTax = true,
    collectTaxIds = true,
): Pick<Stripe.Checkout.SessionCreateParams, 'automatic_tax' | 'tax_id_collection' | 'customer_update'> {
    return {
        automatic_tax: { enabled: enableAutomaticTax },
        ...(collectTaxIds
            ? {
                  tax_id_collection: { enabled: true },
                  customer_update: { name: 'auto', address: 'auto' },
              }
            : {}),
    };
}