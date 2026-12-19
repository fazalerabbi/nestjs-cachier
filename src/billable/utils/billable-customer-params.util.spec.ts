import {
    applyStripeCustomerToBillable,
    toCustomerCreateParams,
    toCustomerUpdateParams,
} from './billable-customer-params.util';

describe('billable customer params', () => {
    it('maps entity fields to Stripe customer create params', () => {
        expect(
            toCustomerCreateParams({
                id: 'user_1',
                email: 'a@b.c',
                name: 'Ada',
            }),
        ).toEqual({
            email: 'a@b.c',
            name: 'Ada',
            metadata: { billable_id: 'user_1' },
        });
    });

    it('omits optional fields when missing on create/update', () => {
        expect(toCustomerCreateParams({ id: '1' })).toEqual({
            email: undefined,
            name: undefined,
            metadata: { billable_id: '1' },
        });
        expect(toCustomerUpdateParams({ id: '1' })).toEqual({ email: undefined, name: undefined });
    });

    it('applies default payment method details when expanded', () => {
        const entity = { id: '1', stripeId: 'cus_1' };
        applyStripeCustomerToBillable(entity, {
            id: 'cus_1',
            object: 'customer',
            invoice_settings: {
                default_payment_method: {
                    id: 'pm_1',
                    object: 'payment_method',
                    type: 'card',
                    card: { last4: '4242' },
                },
            },
        } as any);

        expect(entity).toMatchObject({
            stripeId: 'cus_1',
            pmType: 'card',
            pmLastFour: '4242',
        });
    });

    it('skips pm fields when default payment method is not expanded object', () => {
        const entity = { id: '1', stripeId: 'cus_1', pmType: 'card' as string | null, pmLastFour: '1111' as string | null };
        applyStripeCustomerToBillable(entity, {
            id: 'cus_1',
            object: 'customer',
            invoice_settings: { default_payment_method: 'pm_id_only' },
        } as any);
        expect(entity.pmType).toBe('card');
    });
});