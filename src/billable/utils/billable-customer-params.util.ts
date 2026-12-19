import Stripe from 'stripe';
import { BillableEntity } from '../interfaces/billable-fields.interface';

export function toCustomerCreateParams(entity: BillableEntity): Stripe.CustomerCreateParams {
    return {
        email: entity.email ?? undefined,
        name: entity.name ?? undefined,
        metadata: {
            billable_id: String(entity.id),
        },
    };
}

export function toCustomerUpdateParams(entity: BillableEntity): Stripe.CustomerUpdateParams {
    return {
        email: entity.email ?? undefined,
        name: entity.name ?? undefined,
    };
}

export function applyStripeCustomerToBillable<T extends BillableEntity>(
    entity: T,
    customer: Stripe.Customer,
): T {
    entity.stripeId = customer.id;
    const defaultPm = customer.invoice_settings?.default_payment_method;

    if (defaultPm && typeof defaultPm === 'object' && 'type' in defaultPm) {
        entity.pmType = defaultPm.type ?? entity.pmType ?? null;
        if ('card' in defaultPm && defaultPm.card) {
            entity.pmLastFour = defaultPm.card.last4 ?? entity.pmLastFour ?? null;
        }
    }

    return entity;
}