import { Test } from '@nestjs/testing';
import Stripe from 'stripe';
import { StripeService } from '../../services/stripe.service';
import { BillableCheckoutService } from './billable-checkout.service';

describe('BillableCheckoutService', () => {
    let service: BillableCheckoutService;
    const checkoutSession = { create: jest.fn() };

    beforeEach(async () => {
        checkoutSession.create.mockReset();
        const moduleRef = await Test.createTestingModule({
            providers: [
                BillableCheckoutService,
                { provide: StripeService, useValue: { checkoutSession } },
            ],
        }).compile();
        service = moduleRef.get(BillableCheckoutService);
    });

    it('creates one-time checkout with optional destination charge', async () => {
        checkoutSession.create.mockResolvedValue({ id: 'cs_1' });

        await service.createOneTimeCheckout(
            { id: 'u1', stripeId: 'cus_1' },
            {
                lineItems: [{ price: 'price_1', quantity: 1 }],
                successUrl: 'https://ok',
                cancelUrl: 'https://cancel',
                destinationAccountId: 'acct_1',
                applicationFeeAmount: 50,
            },
        );

        expect(checkoutSession.create).toHaveBeenCalledWith(
            expect.objectContaining({
                mode: 'payment',
                customer: 'cus_1',
                payment_intent_data: expect.objectContaining({
                    transfer_data: { destination: 'acct_1' },
                }),
            }),
            undefined,
        );
    });

    it('creates subscription checkout', async () => {
        checkoutSession.create.mockResolvedValue({ id: 'cs_sub' });

        await service.createSubscriptionCheckout(
            { id: 'u1', stripeId: 'cus_1' },
            {
                priceId: 'price_1',
                successUrl: 'https://ok',
                cancelUrl: 'https://cancel',
                trialPeriodDays: 7,
                couponId: 'coup_1',
            },
        );

        expect(checkoutSession.create).toHaveBeenCalledWith(
            expect.objectContaining({
                mode: 'subscription',
                subscription_data: { trial_period_days: 7 },
                discounts: [{ coupon: 'coup_1' }],
            }),
            undefined,
        );
    });

    it('creates guest checkout', async () => {
        checkoutSession.create.mockResolvedValue({ id: 'cs_guest' });
        await service.createGuestCheckout({
            mode: 'payment',
            line_items: [],
            success_url: 's',
            cancel_url: 'c',
        });
        expect(checkoutSession.create).toHaveBeenCalledWith(
            expect.objectContaining({ mode: 'payment', success_url: 's' }),
            undefined,
        );
    });
});