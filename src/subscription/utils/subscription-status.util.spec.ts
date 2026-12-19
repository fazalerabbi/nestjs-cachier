import Stripe from 'stripe';
import {
    mapStripeSubscriptionToRecord,
    subscriptionCancelledStatus,
    subscriptionIsActive,
    subscriptionOnGracePeriodFromRecord,
    subscriptionOnGracePeriodFromStripe,
    subscriptionOnTrialStatus,
} from './subscription-status.util';

describe('subscription-status.util', () => {
    it('detects active and trial statuses', () => {
        expect(subscriptionIsActive('active')).toBe(true);
        expect(subscriptionIsActive('trialing')).toBe(true);
        expect(subscriptionIsActive('canceled')).toBe(false);
        expect(subscriptionOnTrialStatus('trialing')).toBe(true);
        expect(subscriptionOnTrialStatus('active')).toBe(false);
    });

    it('maps stripe subscription to record', () => {
        const subscription = {
            id: 'sub_1',
            status: 'active',
            items: { data: [{ price: { id: 'price_1' }, quantity: 2 }] },
            trial_end: null,
            cancel_at: null,
        } as Stripe.Subscription;

        const record = mapStripeSubscriptionToRecord(subscription, 'user-1', 'default');
        expect(record.stripeId).toBe('sub_1');
        expect(record.stripePrice).toBe('price_1');
        expect(record.quantity).toBe(2);
    });

    it('grace period from stripe and record', () => {
        const sub = { cancel_at_period_end: true, status: 'active' } as Stripe.Subscription;
        expect(subscriptionOnGracePeriodFromStripe(sub)).toBe(true);

        const future = new Date(Date.now() + 60_000);
        expect(
            subscriptionOnGracePeriodFromRecord({
                id: '1',
                billableId: 'u',
                name: 'default',
                stripeId: 'sub',
                stripeStatus: 'active',
                stripePrice: null,
                quantity: null,
                trialEndsAt: null,
                endsAt: future,
            }),
        ).toBe(true);

        expect(
            subscriptionOnGracePeriodFromRecord({
                id: '1',
                billableId: 'u',
                name: 'default',
                stripeId: 'sub',
                stripeStatus: 'active',
                stripePrice: null,
                quantity: null,
                trialEndsAt: null,
                endsAt: null,
            }),
        ).toBe(false);
    });

    it('detects cancelled statuses', () => {
        expect(subscriptionCancelledStatus('canceled')).toBe(true);
        expect(subscriptionCancelledStatus('active')).toBe(false);
    });

    it('grace period false when not cancel at period end', () => {
        const sub = { cancel_at_period_end: false, status: 'active' } as Stripe.Subscription;
        expect(subscriptionOnGracePeriodFromStripe(sub)).toBe(false);
    });
});