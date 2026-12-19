import { Test } from '@nestjs/testing';
import Stripe from 'stripe';
import { BillableCheckoutService } from './checkout/services/billable-checkout.service';
import { BillableInvoiceService } from './invoices/services/billable-invoice.service';
import { StripeService } from './services/stripe.service';
import { TestModuleMetaData, mockNestjsCashierModuleOptions } from './services/stripe/constants';
import { ConfigService } from './services/config.service';
import { stripeSdkMock } from './testing/stripe-sdk.mock';
import { SubscriptionBuilder } from './subscription/subscription.builder';
import { InMemorySubscriptionRepository } from './subscription/testing/in-memory-subscription.repository';
import { BillableSubscriptionService } from './subscription/services/billable-subscription.service';
import { WebhookService } from './webhooks/services/webhook.service';
import { applyStripeCustomerToBillable } from './billable/utils/billable-customer-params.util';
import { mapStripeSubscriptionToRecord } from './subscription/utils/subscription-status.util';
import { BillableService } from './billable/services/billable.service';
import { InMemoryBillableRepository } from './billable/testing/in-memory-billable.repository';
import { BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { mapStripeError } from './utils/stripe-error.util';

describe('coverage branch gaps', () => {
    it('covers optional checkout and invoice parameter branches', async () => {
        const checkoutSession = { create: jest.fn().mockResolvedValue({ id: 'cs' }) };
        const invoice = {
            list: jest.fn().mockResolvedValue({ data: [] }),
            retrieveUpcoming: jest.fn().mockResolvedValue({ id: 'in' }),
            createPreview: jest.fn().mockResolvedValue({ id: 'in' }),
            pay: jest.fn().mockResolvedValue({ id: 'in' }),
        };

        const checkoutModule = await Test.createTestingModule({
            providers: [
                BillableCheckoutService,
                { provide: StripeService, useValue: { checkoutSession } },
            ],
        }).compile();
        const checkout = checkoutModule.get(BillableCheckoutService);

        await checkout.createOneTimeCheckout(
            { id: 'u1', stripeId: 'cus_1' },
            { lineItems: [{ price: 'price_1' }], successUrl: 's', cancelUrl: 'c', enableTax: false },
        );
        await checkout.createSubscriptionCheckout(
            { id: 'u1', stripeId: 'cus_1' },
            { priceId: 'price_1', successUrl: 's', cancelUrl: 'c' },
        );

        const invoiceModule = await Test.createTestingModule({
            providers: [BillableInvoiceService, { provide: StripeService, useValue: { invoice } }],
        }).compile();
        const invoices = invoiceModule.get(BillableInvoiceService);
        await invoices.listForBillable({ id: 'u1', stripeId: 'cus_1' });
        await invoices.upcomingForBillable({ id: 'u1', stripeId: 'cus_1' });
        await invoices.payInvoice('in_1');
    });

    it('covers subscription builder automaticTax default and billable subscription branches', async () => {
        const module = await Test.createTestingModule({
            ...TestModuleMetaData,
            providers: [...TestModuleMetaData.providers, BillableSubscriptionService],
        }).compile();
        const stripe = module.get(StripeService);
        const subscriptions = module.get(BillableSubscriptionService);
        const repo = new InMemorySubscriptionRepository();

        jest.spyOn(stripe.subscription, 'create').mockResolvedValue({
            id: 'sub_x',
            status: 'active',
            items: { data: [{ price: { id: 'price_1' }, quantity: 1 }] },
        } as Stripe.Subscription);

        await new SubscriptionBuilder(
            stripe,
            { id: 'u1', stripeId: 'cus_1' },
            repo,
            'default',
            ['price_1'],
        )
            .automaticTax()
            .create();

        await repo.save({
            id: 'local',
            billableId: 'u2',
            name: 'default',
            stripeId: 'sub_2',
            stripeStatus: 'active',
            stripePrice: null,
            quantity: null,
            trialEndsAt: null,
            endsAt: null,
        });
        expect(await subscriptions.subscribed({ id: 'u2' }, repo)).toBe(true);

        const record = (await repo.findByName('u2', 'default'))!;
        jest.spyOn(stripe.subscription, 'update').mockResolvedValue({
            id: 'sub_2',
            status: 'active',
            cancel_at_period_end: true,
            cancel_at: null,
        } as Stripe.Subscription);
        await subscriptions.cancel(record, repo);
    });

    it('covers billable customer pm optional chaining branches', () => {
        const entity = { id: '1', pmType: 'legacy', pmLastFour: '0000' };
        applyStripeCustomerToBillable(entity, {
            id: 'cus',
            object: 'customer',
            invoice_settings: {
                default_payment_method: {
                    type: 'card',
                    card: { last4: '9999' },
                },
            },
        } as Stripe.Customer);
        expect(entity.pmType).toBe('card');
        expect(entity.pmLastFour).toBe('9999');

        const keepLastFour = { id: '2', pmType: null, pmLastFour: '1111' };
        applyStripeCustomerToBillable(keepLastFour, {
            id: 'cus',
            object: 'customer',
            invoice_settings: {
                default_payment_method: {
                    type: 'card',
                    card: {},
                },
            },
        } as Stripe.Customer);
        expect(keepLastFour.pmLastFour).toBe('1111');

        const nullPmType = { id: '3', pmType: null, pmLastFour: null };
        applyStripeCustomerToBillable(nullPmType, {
            id: 'cus',
            object: 'customer',
            invoice_settings: {
                default_payment_method: {
                    type: null as unknown as string,
                    card: { last4: null as unknown as string },
                },
            },
        } as Stripe.Customer);
        expect(nullPmType.pmType).toBeNull();
        expect(nullPmType.pmLastFour).toBeNull();
    });

    it('covers mapStripeSubscriptionToRecord missing item fields', () => {
        const record = mapStripeSubscriptionToRecord(
            {
                id: 'sub',
                status: 'active',
                items: { data: [] },
                trial_end: null,
                cancel_at: null,
            } as Stripe.Subscription,
            'u1',
            'default',
        );
        expect(record.stripePrice).toBeNull();
        expect(record.quantity).toBeNull();
        expect(record.trialEndsAt).toBeNull();
        expect(record.endsAt).toBeNull();

        const withDates = mapStripeSubscriptionToRecord(
            {
                id: 'sub2',
                status: 'active',
                items: { data: [{ price: { id: 'p' }, quantity: 1 }] },
                trial_end: 1_700_000_000,
                cancel_at: 1_800_000_000,
            } as Stripe.Subscription,
            'u1',
            'default',
        );
        expect(withDates.trialEndsAt).toEqual(new Date(1_700_000_000 * 1000));
        expect(withDates.endsAt).toEqual(new Date(1_800_000_000 * 1000));
    });

    it('covers billable setup intent defaults and mapStripeError missing statusCode', () => {
        const setupIntent = { create: jest.fn().mockResolvedValue({ id: 'seti' }) };
        const billable = new BillableService({ setupIntent } as unknown as StripeService);
        void billable.createSetupIntent({ id: 'u1', stripeId: 'cus_1' });

        expect(() =>
            mapStripeError({
                type: 'invalid_request_error',
                message: 'x',
                statusCode: undefined,
            } as unknown as Stripe.errors.StripeError),
        ).toThrow(InternalServerErrorException);

        const StripeActual = jest.requireActual('stripe').default;
        const withStatus = new StripeActual.errors.StripeInvalidRequestError({
            message: 'bad',
            type: 'invalid_request_error',
        });
        Object.defineProperty(withStatus, 'statusCode', { value: 400 });
        expect(() => mapStripeError(withStatus)).toThrow(BadRequestException);
    });

    it('rethrows non-verification webhook errors', () => {
        const stripe = { webhooks: { constructEvent: jest.fn(() => { throw new Error('boom'); }) } };
        const service = new WebhookService(
            new ConfigService({ secret: 'sk', webhookSecret: 'whsec' }),
            stripe as unknown as Stripe,
        );
        expect(() => service.constructEvent('{}', 'sig')).toThrow('boom');
    });

    it('covers stripe service default-parameter calls', async () => {
        const module = await Test.createTestingModule({
            providers: [
                ...TestModuleMetaData.providers.filter(
                    (p) => !(typeof p === 'object' && 'provide' in p && p.provide === ConfigService),
                ),
                {
                    provide: ConfigService,
                    useFactory: () =>
                        new ConfigService({ ...mockNestjsCashierModuleOptions, defaultCurrency: 'usd', connectAccountId: 'acct_mod' }),
                },
            ],
        }).compile();
        const service = module.get(StripeService);
        const stripeMock = stripeSdkMock;

        stripeMock.customers.create.mockResolvedValue({});
        stripeMock.customers.update.mockResolvedValue({});
        stripeMock.subscriptions.create.mockResolvedValue({ id: 'sub' });
        stripeMock.subscriptions.update.mockResolvedValue({ id: 'sub' });
        stripeMock.coupons.create.mockResolvedValue({});
        stripeMock.refunds.create.mockResolvedValue({});
        stripeMock.promotionCodes.list.mockResolvedValue({ data: [] });
        stripeMock.setupIntents.create.mockResolvedValue({});
        stripeMock.setupIntents.update.mockResolvedValue({});
        stripeMock.setupIntents.cancel.mockResolvedValue({});
        stripeMock.setupIntents.confirm.mockResolvedValue({});
        stripeMock.setupIntents.verifyMicrodeposits.mockResolvedValue({});
        stripeMock.paymentIntents.update.mockResolvedValue({});
        stripeMock.paymentIntents.create.mockResolvedValue({});
        stripeMock.prices.create.mockResolvedValue({ id: 'price' });
        stripeMock.accounts.create.mockResolvedValue({ id: 'acct' });
        stripeMock.accounts.update.mockResolvedValue({ id: 'acct' });
        stripeMock.accountLinks.create.mockResolvedValue({ url: 'https://stripe' });
        stripeMock.invoices.list.mockResolvedValue({ data: [] });
        stripeMock.products.create.mockResolvedValue({ id: 'prod' });
        stripeMock.products.list.mockResolvedValue({ data: [] });

        await service.customer.create();
        await service.customer.update('cus_1');
        await service.customer.list();
        await service.subscription.create({ customer: 'cus_1', items: [{ price: 'price_1' }] });
        await expect(service.subscription.create(undefined as unknown as Stripe.SubscriptionCreateParams)).rejects.toThrow(
            BadRequestException,
        );
        await service.subscription.update('sub_1');
        await service.subscription.list();
        await service.coupon.create();
        await service.refund.create();
        await service.promotionCode.list();
        await service.setupIntent.create();
        await service.setupIntent.list();
        await service.setupIntent.update('seti_1');
        await service.setupIntent.cancel('seti_1');
        await service.setupIntent.confirm('seti_1');
        await service.setupIntent.verifyMicrodeposits('seti_1');
        await service.paymentIntent.create();
        await service.paymentIntent.update('pi_1');
        await service.price.create();
        await service.price.create({ unit_amount: 100 } as Stripe.PriceCreateParams);
        await service.price.create({ currency: 'eur', unit_amount: 100 });
        await service.price.update('price_1');
        await service.account.create();
        await service.account.createExpress();
        await service.account.update('acct_1');
        await service.accountLink.create('acct_1');
        await service.invoice.list();
        await service.product.create('Product name');
        await service.product.list();
        await service.product.update('prod_1');

        expect(stripeMock.accounts.create).toHaveBeenCalledWith({ type: 'express' });
        expect(stripeMock.accounts.create.mock.calls[0]).toEqual([{}]);

        stripeMock.customers.create.mockResolvedValue({});
        await service.customer.create({ email: 'solo@example.com' });
        expect(stripeMock.customers.create).toHaveBeenLastCalledWith(
            { email: 'solo@example.com' },
            { stripeAccount: 'acct_mod' },
        );
        await service.customer.create({}, {});
        expect(stripeMock.customers.create).toHaveBeenLastCalledWith({}, { stripeAccount: 'acct_mod' });
        await service.customer.create({ email: 'meta@example.com' }, { idempotencyKey: 'idem-1' });
        expect(stripeMock.customers.create).toHaveBeenLastCalledWith(
            { email: 'meta@example.com' },
            { idempotencyKey: 'idem-1', stripeAccount: 'acct_mod' },
        );
        await service.customer.create({}, null as unknown as undefined);

        await service.customer.create({}, { stripeAccount: 'acct_override' });
        expect(stripeMock.customers.create).toHaveBeenLastCalledWith({}, { stripeAccount: 'acct_override' });

        stripeMock.accounts.create.mockClear();
        await service.account.create({ country: 'US' });
        expect(stripeMock.accounts.create).toHaveBeenCalledWith({ country: 'US' });

        const platformOnlyModule = await Test.createTestingModule(TestModuleMetaData).compile();
        const platformOnly = platformOnlyModule.get(StripeService);
        stripeMock.customers.create.mockClear();
        await platformOnly.customer.create({ email: 'a@b.c' });
        expect(stripeMock.customers.create).toHaveBeenCalledWith({ email: 'a@b.c' });
        await platformOnly.customer.create({ email: 'b@c.d' }, {});
        expect(stripeMock.customers.create).toHaveBeenLastCalledWith({ email: 'b@c.d' }, {});
    });

    it('covers product update invalid options branch', async () => {
        const module = await Test.createTestingModule(TestModuleMetaData).compile();
        const service = module.get(StripeService);
        await expect(service.product.update('prod_1', 'bad' as unknown as Stripe.ProductUpdateParams)).rejects.toThrow(
            BadRequestException,
        );
    });
});