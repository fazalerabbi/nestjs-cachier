import { Injectable } from '@nestjs/common';
import Stripe from 'stripe';
import { BillableEntity } from '../../billable/interfaces/billable-fields.interface';
import { requireStripeId } from '../../billable/utils/billable-status.util';
import { CashierRequestOptions } from '../../interfaces/cashier-request-options.interface';
import { StripeService } from '../../services/stripe.service';
import { checkoutTaxCollectionOptions } from '../utils/checkout-tax.util';
import { buildCheckoutSessionDestinationCharge } from '../../connect';

@Injectable()
export class BillableCheckoutService {
    constructor(private readonly stripeService: StripeService) {}

    public async createOneTimeCheckout(
        billable: BillableEntity,
        params: {
            lineItems: Stripe.Checkout.SessionCreateParams.LineItem[];
            successUrl: string;
            cancelUrl: string;
            enableTax?: boolean;
            destinationAccountId?: string;
            applicationFeeAmount?: number;
        },
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.Checkout.Session> {
        const connect =
            params.destinationAccountId != null
                ? buildCheckoutSessionDestinationCharge({
                      destinationAccountId: params.destinationAccountId,
                      applicationFeeAmount: params.applicationFeeAmount,
                  })
                : {};

        return this.stripeService.checkoutSession.create(
            {
                mode: 'payment',
                customer: requireStripeId(billable),
                line_items: params.lineItems,
                success_url: params.successUrl,
                cancel_url: params.cancelUrl,
                ...checkoutTaxCollectionOptions(params.enableTax !== false),
                ...connect,
            },
            requestOptions,
        );
    }

    public async createSubscriptionCheckout(
        billable: BillableEntity,
        params: {
            priceId: string;
            successUrl: string;
            cancelUrl: string;
            quantity?: number;
            trialPeriodDays?: number;
            enableTax?: boolean;
            couponId?: string;
        },
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.Checkout.Session> {
        return this.stripeService.checkoutSession.create(
            {
                mode: 'subscription',
                customer: requireStripeId(billable),
                line_items: [{ price: params.priceId, quantity: params.quantity ?? 1 }],
                success_url: params.successUrl,
                cancel_url: params.cancelUrl,
                ...(params.trialPeriodDays != null
                    ? { subscription_data: { trial_period_days: params.trialPeriodDays } }
                    : {}),
                ...(params.couponId ? { discounts: [{ coupon: params.couponId }] } : {}),
                ...checkoutTaxCollectionOptions(params.enableTax !== false),
            },
            requestOptions,
        );
    }

    public async createGuestCheckout(
        params: Omit<Stripe.Checkout.SessionCreateParams, 'mode'> & { mode: 'payment' | 'subscription' },
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.Checkout.Session> {
        return this.stripeService.checkoutSession.create(
            {
                ...checkoutTaxCollectionOptions(),
                ...params,
            },
            requestOptions,
        );
    }
}