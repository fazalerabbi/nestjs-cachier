import { InMemorySubscriptionRepository } from './in-memory-subscription.repository';

describe('InMemorySubscriptionRepository', () => {
    it('finds by id, name, and active subscriptions', async () => {
        const repo = new InMemorySubscriptionRepository();
        await repo.save({
            id: 'local-1',
            billableId: 'u1',
            name: 'default',
            stripeId: 'sub_1',
            stripeStatus: 'active',
            stripePrice: 'price_1',
            quantity: 1,
            trialEndsAt: null,
            endsAt: null,
        });
        await repo.save({
            id: 'local-2',
            billableId: 'u1',
            name: 'addon',
            stripeId: 'sub_2',
            stripeStatus: 'canceled',
            stripePrice: null,
            quantity: null,
            trialEndsAt: null,
            endsAt: null,
        });

        expect(await repo.findById('local-1')).toMatchObject({ name: 'default' });
        expect(await repo.findById('missing')).toBeNull();
        expect(await repo.findByName('u1', 'default')).toMatchObject({ stripeId: 'sub_1' });
        expect(await repo.findByName('u1', 'nope')).toBeNull();
        expect(await repo.findActiveByBillable('u1')).toHaveLength(1);
    });
});