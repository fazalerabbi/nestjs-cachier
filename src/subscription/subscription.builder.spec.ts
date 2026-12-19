import Stripe from 'stripe';
import { SubscriptionBuilder } from './subscription.builder';
import { InMemorySubscriptionRepository } from './testing/in-memory-subscription.repository';

describe('SubscriptionBuilder', () => {
    const subscription = { create: jest.fn() };
    const stripeService = { subscription } as unknown as import('../services/stripe.service').StripeService;
    let repo: InMemorySubscriptionRepository;

    beforeEach(() => {
        subscription.create.mockReset();
        repo = new InMemorySubscriptionRepository();
    });

    it('builds create params and persists record', async () => {
        subscription.create.mockResolvedValue({
            id: 'sub_1',
            status: 'active',
            items: { data: [{ price: { id: 'price_1' }, quantity: 2 }] },
            trial_end: 1_700_000_000,
            cancel_at: null,
        } as Stripe.Subscription);

        const record = await new SubscriptionBuilder(
            stripeService,
            { id: 'u1', stripeId: 'cus_1' },
            repo,
            'default',
            ['price_1'],
        )
            .quantity(2)
            .trialDays(14)
            .trialUntil(new Date(1_800_000_000_000))
            .withCoupon('coup_1')
            .withPromotionCode('promo_1')
            .automaticTax(false)
            .withParams({ metadata: { plan: 'pro' } })
            .create();

        expect(subscription.create).toHaveBeenCalledWith(
            expect.objectContaining({
                customer: 'cus_1',
                trial_period_days: 14,
                discounts: [{ promotion_code: 'promo_1' }],
                automatic_tax: { enabled: false },
            }),
            undefined,
        );
        expect(record.stripeId).toBe('sub_1');
        expect(record.name).toBe('default');
    });
});