import { Test, TestingModule } from '@nestjs/testing';
import nock = require('nock');
import { NestjsCashierModule } from '../nestjs-cashier.module';
import { StripeService } from '../services/stripe.service';
import { STRIPE_CLIENT } from '../tokens/stripe-client.token';
import Stripe from 'stripe';

/**
 * HTTP-level integration tests: real Stripe SDK + nock (no jest.mock('stripe')).
 * Optional: run against stripe-mock with STRIPE_MOCK_BASE_URL=http://localhost:12111
 */
describe('Stripe Connect integration', () => {
    afterEach(() => {
        nock.cleanAll();
    });

    it('exposes one shared STRIPE_CLIENT for all services', async () => {
        const module: TestingModule = await Test.createTestingModule({
            imports: [
                NestjsCashierModule.forRoot({
                    secret: 'sk_test_shared_client',
                }),
            ],
        }).compile();

        const fromToken = module.get<Stripe>(STRIPE_CLIENT);
        const fromTokenAgain = module.get<Stripe>(STRIPE_CLIENT);

        expect(fromToken).toBe(fromTokenAgain);
    });

    it('sends Stripe-Account header on connect-scoped customer create', async () => {
        const scope = nock('https://api.stripe.com')
            .post('/v1/customers')
            .matchHeader('authorization', 'Bearer sk_test_integration')
            .matchHeader('stripe-account', 'acct_explicit')
            .reply(200, {
                id: 'cus_nock',
                object: 'customer',
                email: 'buyer@example.com',
            });

        const module: TestingModule = await Test.createTestingModule({
            imports: [
                NestjsCashierModule.forRoot({
                    secret: 'sk_test_integration',
                }),
            ],
        }).compile();

        const stripeService = module.get<StripeService>(StripeService);
        const customer = await stripeService.customer.create(
            { email: 'buyer@example.com' },
            { stripeAccount: 'acct_explicit' },
        );

        expect(customer.id).toBe('cus_nock');
        expect(scope.isDone()).toBe(true);
    });

    it('applies module connectAccountId when stripeAccount is omitted', async () => {
        const scope = nock('https://api.stripe.com')
            .post('/v1/customers')
            .matchHeader('stripe-account', 'acct_from_module')
            .reply(200, { id: 'cus_module', object: 'customer' });

        const module: TestingModule = await Test.createTestingModule({
            imports: [
                NestjsCashierModule.forRoot({
                    secret: 'sk_test_module_connect',
                    connectAccountId: 'acct_from_module',
                }),
            ],
        }).compile();

        const stripeService = module.get<StripeService>(StripeService);
        await stripeService.customer.create({ email: 'seller-customer@example.com' });

        expect(scope.isDone()).toBe(true);
    });

    it('does not send Stripe-Account for platform account.create', async () => {
        let sawStripeAccountHeader = false;

        const scope = nock('https://api.stripe.com')
            .post('/v1/accounts')
            .reply(function () {
                const headers = this.req.headers;
                sawStripeAccountHeader = Boolean(headers['stripe-account']);
                return [
                    200,
                    {
                        id: 'acct_new',
                        object: 'account',
                        type: 'express',
                    },
                ];
            });

        const module: TestingModule = await Test.createTestingModule({
            imports: [
                NestjsCashierModule.forRoot({
                    secret: 'sk_test_platform',
                    connectAccountId: 'acct_should_not_attach',
                }),
            ],
        }).compile();

        const stripeService = module.get<StripeService>(StripeService);
        await stripeService.account.createExpress();

        expect(sawStripeAccountHeader).toBe(false);
        expect(scope.isDone()).toBe(true);
    });
});

const stripeMockBaseUrl = process.env.STRIPE_MOCK_BASE_URL;

(stripeMockBaseUrl ? describe : describe.skip)('stripe-mock (optional)', () => {
    it('creates a customer against stripe-mock', async () => {
        const url = new URL(stripeMockBaseUrl!);
        const stripeClient = new Stripe('sk_test_123', {
            host: url.hostname,
            port: Number(url.port || (url.protocol === 'https:' ? 443 : 12111)),
            protocol: url.protocol.replace(':', '') as 'http' | 'https',
            apiVersion: '2024-06-20',
        });

        const module: TestingModule = await Test.createTestingModule({
            imports: [
                NestjsCashierModule.forRoot({
                    secret: 'sk_test_123',
                }),
            ],
        })
            .overrideProvider(STRIPE_CLIENT)
            .useValue(stripeClient)
            .compile();

        const stripeService = module.get<StripeService>(StripeService);
        const customer = await stripeService.customer.create({ email: 'mock@example.com' });
        expect(customer.object).toBe('customer');
        expect(customer.id).toMatch(/^cus_/);
    });
});