import Stripe from 'stripe';

export interface DestinationChargeParamsOptions {
    /** Connected account that receives the transfer (acct_...). */
    destinationAccountId: string;
    /** Platform fee in the smallest currency unit (e.g. cents). */
    applicationFeeAmount?: number;
}

export interface SubscriptionDestinationParamsOptions {
    destinationAccountId: string;
    /** Platform fee as a percent of the subscription amount (0–100). */
    applicationFeePercent?: number;
}

export interface OnBehalfOfChargeParamsOptions {
    connectedAccountId: string;
    applicationFeeAmount?: number;
}

/**
 * Params for a destination charge on a PaymentIntent (platform creates charge; funds transfer to connected account).
 * @see https://docs.stripe.com/connect/destination-charges
 */
export function buildPaymentIntentDestinationCharge(
    options: DestinationChargeParamsOptions,
): Pick<Stripe.PaymentIntentCreateParams, 'transfer_data' | 'application_fee_amount'> {
    if (!options.destinationAccountId) {
        throw new Error('destinationAccountId is required');
    }

    const params: Pick<Stripe.PaymentIntentCreateParams, 'transfer_data' | 'application_fee_amount'> = {
        transfer_data: {
            destination: options.destinationAccountId,
        },
    };

    if (options.applicationFeeAmount !== undefined) {
        params.application_fee_amount = options.applicationFeeAmount;
    }

    return params;
}

/**
 * Params for a destination charge on a Checkout Session in payment mode.
 */
export function buildCheckoutSessionDestinationCharge(
    options: DestinationChargeParamsOptions,
): Pick<Stripe.Checkout.SessionCreateParams, 'payment_intent_data'> {
    const paymentIntentData = buildPaymentIntentDestinationCharge(options);
    return {
        payment_intent_data: paymentIntentData,
    };
}

/**
 * Params for routing subscription payments to a connected account.
 * @see https://docs.stripe.com/connect/subscriptions#destination-charges
 */
export function buildSubscriptionDestinationCharge(
    options: SubscriptionDestinationParamsOptions,
): Pick<Stripe.SubscriptionCreateParams, 'transfer_data' | 'application_fee_percent'> {
    if (!options.destinationAccountId) {
        throw new Error('destinationAccountId is required');
    }

    const params: Pick<Stripe.SubscriptionCreateParams, 'transfer_data' | 'application_fee_percent'> = {
        transfer_data: {
            destination: options.destinationAccountId,
        },
    };

    if (options.applicationFeePercent !== undefined) {
        params.application_fee_percent = options.applicationFeePercent;
    }

    return params;
}

/**
 * Charge on behalf of a connected account (use with platform-created PaymentIntents).
 * @see https://docs.stripe.com/connect/charges#on_behalf_of
 */
export function buildOnBehalfOfCharge(
    options: OnBehalfOfChargeParamsOptions,
): Pick<Stripe.PaymentIntentCreateParams, 'on_behalf_of' | 'transfer_data' | 'application_fee_amount'> {
    if (!options.connectedAccountId) {
        throw new Error('connectedAccountId is required');
    }

    const params: Pick<Stripe.PaymentIntentCreateParams, 'on_behalf_of' | 'transfer_data' | 'application_fee_amount'> = {
        on_behalf_of: options.connectedAccountId,
        transfer_data: {
            destination: options.connectedAccountId,
        },
    };

    if (options.applicationFeeAmount !== undefined) {
        params.application_fee_amount = options.applicationFeeAmount;
    }

    return params;
}

/** Merge destination / fee params into an existing Stripe params object. */
export function mergeConnectChargeParams<T extends object, U extends object>(base: T, connect: U): T & U {
    return { ...base, ...connect };
}