import { BadRequestException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import Stripe from 'stripe';
import { StripeService } from '../../services/stripe.service';
import { TestModuleMetaData } from '../../services/stripe/constants';
import { InMemorySubscriptionRepository } from '../testing/in-memory-subscription.repository';
import { BillableSubscriptionService } from './billable-subscription.service';

describe('BillableSubscriptionService', () => {
    let subscriptions: BillableSubscriptionService;
    let stripe: StripeService;
    let repo: InMemorySubscriptionRepository;

    beforeEach(async () => {
        const module = await Test.createTestingModule({
            ...TestModuleMetaData,
            providers: [...TestModuleMetaData.providers, BillableSubscriptionService],
        }).compile();
        subscriptions = module.get(BillableSubscriptionService);
        stripe = module.get(StripeService);
        repo = new InMemorySubscriptionRepository();
    });

    it('swap updates price on first item', async () => {
        const record = await repo.save({
            id: 'local-1',
            billableId: 'u1',
            name: 'default',
            stripeId: 'sub_1',
            stripeStatus: 'active',
            stripePrice: 'price_old',
            quantity: 1,
            trialEndsAt: null,
            endsAt: null,
        });

        jest.spyOn(stripe.subscription, 'retrieve').mockResolvedValue({
            id: 'sub_1',
            items: { data: [{ id: 'si_1', price: { id: 'price_old' } }] },
        } as Stripe.Subscription);
        jest.spyOn(stripe.subscription, 'update').mockResolvedValue({
            id: 'sub_1',
            status: 'active',
            items: { data: [{ id: 'si_1', price: { id: 'price_new' }, quantity: 1 }] },
        } as Stripe.Subscription);

        const updated = await subscriptions.swap(record, repo, 'price_new');
        expect(updated.stripePrice).toBe('price_new');
        expect(stripe.subscription.update).toHaveBeenCalledWith(
            'sub_1',
            expect.objectContaining({ items: [{ id: 'si_1', price: 'price_new' }] }),
            undefined,
        );
    });

    it('swap throws when no subscription items', async () => {
        const record = await repo.save({
            id: 'local-1',
            billableId: 'u1',
            name: 'default',
            stripeId: 'sub_1',
            stripeStatus: 'active',
            stripePrice: null,
            quantity: null,
            trialEndsAt: null,
            endsAt: null,
        });
        jest.spyOn(stripe.subscription, 'retrieve').mockResolvedValue({
            id: 'sub_1',
            items: { data: [] },
        } as Stripe.Subscription);

        await expect(subscriptions.swap(record, repo, 'price_new')).rejects.toThrow(BadRequestException);
    });

    it('subscribed, subscription lookup, and status helpers', async () => {
        await repo.save({
            id: 'local-2',
            billableId: 'u2',
            name: 'default',
            stripeId: 'sub_2',
            stripeStatus: 'trialing',
            stripePrice: 'price_1',
            quantity: 1,
            trialEndsAt: new Date(),
            endsAt: null,
        });

        expect(await subscriptions.subscribed({ id: 'u2' }, repo, 'default')).toBe(true);
        expect(await subscriptions.subscription({ id: 'u2' }, repo, 'default')).toMatchObject({ stripeId: 'sub_2' });
        const record = (await subscriptions.subscription({ id: 'u2' }, repo, 'default'))!;
        expect(subscriptions.onTrial(record)).toBe(true);
        expect(subscriptions.onGracePeriod(record)).toBe(false);
        expect(subscriptions.cancelled({ ...record, stripeStatus: 'canceled' })).toBe(true);
    });

    it('cancels at period end and immediately', async () => {
        const record = await repo.save({
            id: 'local-3',
            billableId: 'u3',
            name: 'default',
            stripeId: 'sub_3',
            stripeStatus: 'active',
            stripePrice: null,
            quantity: null,
            trialEndsAt: null,
            endsAt: null,
        });

        jest.spyOn(stripe.subscription, 'update').mockResolvedValue({
            id: 'sub_3',
            status: 'active',
            cancel_at_period_end: true,
            cancel_at: 1_900_000_000,
        } as Stripe.Subscription);
        const grace = await subscriptions.cancel(record, repo, true);
        expect(grace.endsAt).toEqual(new Date(1_900_000_000 * 1000));

        jest.spyOn(stripe.subscription, 'cancel').mockResolvedValue({
            id: 'sub_3',
            status: 'canceled',
            cancel_at_period_end: false,
        } as Stripe.Subscription);
        await subscriptions.cancel(grace, repo, false);
        expect(stripe.subscription.cancel).toHaveBeenCalled();
    });

    it('resumes, updates quantity, syncs, and reports usage', async () => {
        const record = await repo.save({
            id: 'local-4',
            billableId: 'u4',
            name: 'default',
            stripeId: 'sub_4',
            stripeStatus: 'active',
            stripePrice: 'price_1',
            quantity: 1,
            trialEndsAt: null,
            endsAt: null,
        });

        jest.spyOn(stripe.subscription, 'resume').mockResolvedValue({
            id: 'sub_4',
            status: 'active',
            items: { data: [{ price: { id: 'price_1' }, quantity: 1 }] },
        } as Stripe.Subscription);
        await subscriptions.resume(record, repo);

        jest.spyOn(stripe.subscription, 'retrieve').mockResolvedValue({
            id: 'sub_4',
            items: { data: [{ id: 'si_4', price: { id: 'price_1' }, quantity: 1 }] },
        } as Stripe.Subscription);
        jest.spyOn(stripe.subscriptionItem, 'update').mockResolvedValue({ id: 'si_4' } as Stripe.SubscriptionItem);
        await subscriptions.updateQuantity(record, repo, 5);

        await subscriptions.syncFromStripe(record, repo);
        jest.spyOn(stripe.meterEvent, 'create').mockResolvedValue({ identifier: 'mtr' } as Stripe.Billing.MeterEvent);
        await subscriptions.reportUsage({
            event_name: 'api_requests',
            payload: { stripe_customer_id: 'cus_1', value: '1' },
        });

        expect(stripe.subscriptionItem.update).toHaveBeenCalledWith('si_4', { quantity: 5 }, undefined);
        expect(stripe.meterEvent.create).toHaveBeenCalled();
    });

    it('updateQuantity throws when no items', async () => {
        const record = await repo.save({
            id: 'local-5',
            billableId: 'u5',
            name: 'default',
            stripeId: 'sub_5',
            stripeStatus: 'active',
            stripePrice: null,
            quantity: null,
            trialEndsAt: null,
            endsAt: null,
        });
        jest.spyOn(stripe.subscription, 'retrieve').mockResolvedValue({
            id: 'sub_5',
            items: { data: [] },
        } as Stripe.Subscription);
        await expect(subscriptions.updateQuantity(record, repo, 2)).rejects.toThrow(BadRequestException);
    });

    it('returns subscription builder from newSubscription', () => {
        const builder = subscriptions.newSubscription({ id: 'u6', stripeId: 'cus_6' }, repo, 'default', ['price_1']);
        expect(builder).toBeDefined();
        expect(typeof builder.create).toBe('function');
    });
});