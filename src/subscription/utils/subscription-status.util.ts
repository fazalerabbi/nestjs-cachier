import Stripe from 'stripe';
import { SubscriptionRecord } from '../interfaces/subscription-record.interface';

const ACTIVE_STATUSES: Stripe.Subscription.Status[] = ['active', 'trialing'];

export function subscriptionIsActive(status: string): boolean {
    return ACTIVE_STATUSES.includes(status as Stripe.Subscription.Status);
}

export function subscriptionOnTrialStatus(status: string): boolean {
    return status === 'trialing';
}

export function subscriptionCancelledStatus(status: string): boolean {
    return status === 'canceled' || status === 'unpaid' || status === 'incomplete_expired';
}

export function subscriptionOnGracePeriodFromStripe(subscription: Stripe.Subscription): boolean {
    return subscription.cancel_at_period_end && subscriptionIsActive(subscription.status);
}

export function subscriptionOnGracePeriodFromRecord(record: SubscriptionRecord): boolean {
    if (!record.endsAt) {
        return false;
    }
    return subscriptionIsActive(record.stripeStatus) && record.endsAt.getTime() > Date.now();
}

export function mapStripeSubscriptionToRecord<TBillableId>(
    subscription: Stripe.Subscription,
    billableId: TBillableId,
    name: string,
    recordId?: string,
): SubscriptionRecord<TBillableId> {
    const primaryItem = subscription.items.data[0];
    return {
        id: recordId ?? subscription.id,
        billableId,
        name,
        stripeId: subscription.id,
        stripeStatus: subscription.status,
        stripePrice: primaryItem?.price?.id ?? null,
        quantity: primaryItem?.quantity ?? null,
        trialEndsAt: subscription.trial_end ? new Date(subscription.trial_end * 1000) : null,
        endsAt: subscription.cancel_at ? new Date(subscription.cancel_at * 1000) : null,
    };
}