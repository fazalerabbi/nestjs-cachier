import Stripe from 'stripe';
import { CashierRequestOptions } from '../interfaces/cashier-request-options.interface';
import { BillableEntity } from '../billable/interfaces/billable-fields.interface';
import { requireStripeId } from '../billable/utils/billable-status.util';
import { StripeService } from '../services/stripe.service';
import { SubscriptionRecord } from './interfaces/subscription-record.interface';
import { SubscriptionRepository } from './interfaces/subscription-repository.interface';
import { mapStripeSubscriptionToRecord } from './utils/subscription-status.util';

export class SubscriptionBuilder {
    private readonly params: Stripe.SubscriptionCreateParams;

    constructor(
        private readonly stripeService: StripeService,
        private readonly billable: BillableEntity,
        private readonly repository: SubscriptionRepository,
        private readonly subscriptionName: string,
        priceIds: string[],
        private readonly requestOptions?: CashierRequestOptions,
    ) {
        this.params = {
            customer: requireStripeId(billable),
            items: priceIds.map((price) => ({ price })),
            metadata: {
                subscription_name: subscriptionName,
            },
        };
    }

    public quantity(qty: number): this {
        if (this.params.items?.[0]) {
            this.params.items[0].quantity = qty;
        }
        return this;
    }

    public trialDays(days: number): this {
        this.params.trial_period_days = days;
        return this;
    }

    public trialUntil(date: Date): this {
        this.params.trial_end = Math.floor(date.getTime() / 1000);
        return this;
    }

    public withCoupon(couponId: string): this {
        this.params.discounts = [{ coupon: couponId }];
        return this;
    }

    public withPromotionCode(promotionCodeId: string): this {
        this.params.discounts = [{ promotion_code: promotionCodeId }];
        return this;
    }

    public automaticTax(enabled = true): this {
        this.params.automatic_tax = { enabled };
        return this;
    }

    public withParams(params: Partial<Stripe.SubscriptionCreateParams>): this {
        Object.assign(this.params, params);
        return this;
    }

    public async create(): Promise<SubscriptionRecord> {
        const subscription = await this.stripeService.subscription.create(this.params, this.requestOptions);
        const record = mapStripeSubscriptionToRecord(subscription, this.billable.id, this.subscriptionName);
        return this.repository.save(record);
    }
}