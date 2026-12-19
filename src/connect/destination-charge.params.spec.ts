import {
    buildCheckoutSessionDestinationCharge,
    buildOnBehalfOfCharge,
    buildPaymentIntentDestinationCharge,
    buildSubscriptionDestinationCharge,
    mergeConnectChargeParams,
} from './destination-charge.params';

describe('destination charge params', () => {
    const destination = 'acct_destination';

    it('builds payment intent destination charge params', () => {
        expect(buildPaymentIntentDestinationCharge({ destinationAccountId: destination })).toEqual({
            transfer_data: { destination },
        });

        expect(
            buildPaymentIntentDestinationCharge({
                destinationAccountId: destination,
                applicationFeeAmount: 250,
            }),
        ).toEqual({
            transfer_data: { destination },
            application_fee_amount: 250,
        });
    });

    it('builds checkout session payment_intent_data', () => {
        expect(
            buildCheckoutSessionDestinationCharge({
                destinationAccountId: destination,
                applicationFeeAmount: 100,
            }),
        ).toEqual({
            payment_intent_data: {
                transfer_data: { destination },
                application_fee_amount: 100,
            },
        });
    });

    it('builds subscription destination params', () => {
        expect(
            buildSubscriptionDestinationCharge({
                destinationAccountId: destination,
                applicationFeePercent: 12.5,
            }),
        ).toEqual({
            transfer_data: { destination },
            application_fee_percent: 12.5,
        });
    });

    it('builds on_behalf_of charge params', () => {
        expect(
            buildOnBehalfOfCharge({
                connectedAccountId: destination,
                applicationFeeAmount: 50,
            }),
        ).toEqual({
            on_behalf_of: destination,
            transfer_data: { destination },
            application_fee_amount: 50,
        });
    });

    it('merges connect params into base params', () => {
        const base = { amount: 1000, currency: 'usd' };
        const connect = buildPaymentIntentDestinationCharge({ destinationAccountId: destination });

        expect(mergeConnectChargeParams(base, connect)).toEqual({
            amount: 1000,
            currency: 'usd',
            transfer_data: { destination },
        });
    });

    it('requires destination account id', () => {
        expect(() => buildPaymentIntentDestinationCharge({ destinationAccountId: '' })).toThrow(
            'destinationAccountId is required',
        );
        expect(() => buildSubscriptionDestinationCharge({ destinationAccountId: '' })).toThrow(
            'destinationAccountId is required',
        );
        expect(() => buildOnBehalfOfCharge({ connectedAccountId: '' })).toThrow('connectedAccountId is required');
    });

    it('builds subscription destination without fee percent', () => {
        expect(buildSubscriptionDestinationCharge({ destinationAccountId: destination })).toEqual({
            transfer_data: { destination },
        });
    });

    it('builds on_behalf_of without application fee', () => {
        expect(buildOnBehalfOfCharge({ connectedAccountId: destination })).toEqual({
            on_behalf_of: destination,
            transfer_data: { destination },
        });
    });
});