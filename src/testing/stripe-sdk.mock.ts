const fn = () => jest.fn();

const StripeActual = jest.requireActual('stripe').default as typeof import('stripe').default;
const webhookHelperClient = new StripeActual('sk_test_webhook_helper');

/** Shared Stripe SDK mock used across unit tests (single jest.mock('stripe') in jest-setup). */
export const stripeSdkMock = {
    customers: {
        create: fn(),
        update: fn(),
        retrieve: fn(),
        list: fn(),
        del: fn(),
        search: fn(),
        createTaxId: fn(),
        listTaxIds: fn(),
        deleteTaxId: fn(),
    },
    subscriptions: {
        create: fn(),
        update: fn(),
        retrieve: fn(),
        list: fn(),
        cancel: fn(),
        resume: fn(),
        search: fn(),
    },
    subscriptionItems: { update: fn() },
    products: {
        create: fn(),
        update: fn(),
        retrieve: fn(),
        list: fn(),
        del: fn(),
        search: fn(),
    },
    prices: {
        create: fn(),
        update: fn(),
        retrieve: fn(),
        list: fn(),
        search: fn(),
    },
    setupIntents: {
        create: fn(),
        update: fn(),
        retrieve: fn(),
        list: fn(),
        cancel: fn(),
        confirm: fn(),
        verifyMicrodeposits: fn(),
    },
    paymentMethods: {
        attach: fn(),
        detach: fn(),
        retrieve: fn(),
        list: fn(),
        update: fn(),
    },
    paymentIntents: {
        create: fn(),
        update: fn(),
        retrieve: fn(),
        confirm: fn(),
        cancel: fn(),
        capture: fn(),
    },
    billingPortal: {
        sessions: { create: fn() },
    },
    accounts: {
        create: fn(),
        update: fn(),
        retrieve: fn(),
    },
    accountLinks: { create: fn() },
    charges: { create: fn(), retrieve: fn() },
    checkout: {
        sessions: { create: fn(), retrieve: fn(), expire: fn() },
    },
    refunds: { create: fn(), retrieve: fn() },
    invoices: {
        list: fn(),
        retrieve: fn(),
        retrieveUpcoming: fn(),
        createPreview: fn(),
        pay: fn(),
    },
    coupons: { create: fn(), retrieve: fn(), del: fn() },
    promotionCodes: { create: fn(), retrieve: fn(), list: fn() },
    billing: {
        meterEvents: { create: fn() },
    },
    webhooks: {
        constructEvent: webhookHelperClient.webhooks.constructEvent.bind(webhookHelperClient.webhooks),
        generateTestHeaderString: webhookHelperClient.webhooks.generateTestHeaderString.bind(
            webhookHelperClient.webhooks,
        ),
    },
};

export function createStripeSdkMockModule() {
    return {
        __esModule: true,
        default: jest.fn(() => stripeSdkMock),
    };
}