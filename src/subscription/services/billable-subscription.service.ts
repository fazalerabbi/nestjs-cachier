import { BadRequestException, Injectable } from '@nestjs/common';
import Stripe from 'stripe';
import { BillableEntity } from '../../billable/interfaces/billable-fields.interface';
import { BillableRepository } from '../../billable/interfaces/billable-repository.interface';
import { CashierRequestOptions } from '../../interfaces/cashier-request-options.interface';
import { StripeService } from '../../services/stripe.service';
import { SubscriptionRecord } from '../interfaces/subscription-record.interface';
import { SubscriptionRepository } from '../interfaces/subscription-repository.interface';
import { SubscriptionBuilder } from '../subscription.builder';
import {
    mapStripeSubscriptionToRecord,
    subscriptionCancelledStatus,
    subscriptionIsActive,
    subscriptionOnGracePeriodFromRecord,
    subscriptionOnGracePeriodFromStripe,
    subscriptionOnTrialStatus,
} from '../utils/subscription-status.util';

@Injectable()
export class BillableSubscriptionService {
    constructor(private readonly stripeService: StripeService) {}

    public newSubscription(
        billable: BillableEntity,
        subscriptionRepository: SubscriptionRepository,
        name: string,
        priceIds: string[],
        requestOptions?: CashierRequestOptions,
    ): SubscriptionBuilder {
        return new SubscriptionBuilder(
            this.stripeService,
            billable,
            subscriptionRepository,
            name,
            priceIds,
            requestOptions,
        );
    }

    public async subscribed(
        billable: BillableEntity,
        subscriptionRepository: SubscriptionRepository,
        name?: string,
    ): Promise<boolean> {
        const records = await subscriptionRepository.findActiveByBillable(billable.id);
        const matching = name ? records.filter((r) => r.name === name) : records;
        return matching.some((r) => subscriptionIsActive(r.stripeStatus));
    }

    public async subscription(
        billable: BillableEntity,
        subscriptionRepository: SubscriptionRepository,
        name: string,
    ): Promise<SubscriptionRecord | null> {
        return subscriptionRepository.findByName(billable.id, name);
    }

    public onTrial(record: SubscriptionRecord): boolean {
        return subscriptionOnTrialStatus(record.stripeStatus);
    }

    public onGracePeriod(record: SubscriptionRecord): boolean {
        return subscriptionOnGracePeriodFromRecord(record);
    }

    public cancelled(record: SubscriptionRecord): boolean {
        return subscriptionCancelledStatus(record.stripeStatus);
    }

    public async cancel(
        record: SubscriptionRecord,
        subscriptionRepository: SubscriptionRepository,
        atPeriodEnd = true,
        requestOptions?: CashierRequestOptions,
    ): Promise<SubscriptionRecord> {
        const stripeSubscription = atPeriodEnd
            ? await this.stripeService.subscription.update(
                  record.stripeId,
                  { cancel_at_period_end: true },
                  requestOptions,
              )
            : await this.stripeService.subscription.cancel(record.stripeId, {}, requestOptions);

        if (subscriptionOnGracePeriodFromStripe(stripeSubscription)) {
            record.endsAt = stripeSubscription.cancel_at
                ? new Date(stripeSubscription.cancel_at * 1000)
                : record.endsAt;
        }
        record.stripeStatus = stripeSubscription.status;
        return subscriptionRepository.save(record);
    }

    public async resume(
        record: SubscriptionRecord,
        subscriptionRepository: SubscriptionRepository,
        requestOptions?: CashierRequestOptions,
    ): Promise<SubscriptionRecord> {
        const stripeSubscription = await this.stripeService.subscription.resume(record.stripeId, {}, requestOptions);
        return subscriptionRepository.save(
            mapStripeSubscriptionToRecord(stripeSubscription, record.billableId, record.name, record.id),
        );
    }

    public async swap(
        record: SubscriptionRecord,
        subscriptionRepository: SubscriptionRepository,
        priceId: string,
        requestOptions?: CashierRequestOptions,
    ): Promise<SubscriptionRecord> {
        const stripeSubscription = await this.stripeService.subscription.retrieve(record.stripeId, {}, requestOptions);
        const itemId = stripeSubscription.items.data[0]?.id;
        if (!itemId) {
            throw new BadRequestException('Subscription has no items to swap');
        }

        const updated = await this.stripeService.subscription.update(
            record.stripeId,
            {
                items: [{ id: itemId, price: priceId }],
                proration_behavior: 'create_prorations',
            },
            requestOptions,
        );

        return subscriptionRepository.save(
            mapStripeSubscriptionToRecord(updated, record.billableId, record.name, record.id),
        );
    }

    public async updateQuantity(
        record: SubscriptionRecord,
        subscriptionRepository: SubscriptionRepository,
        quantity: number,
        requestOptions?: CashierRequestOptions,
    ): Promise<SubscriptionRecord> {
        const stripeSubscription = await this.stripeService.subscription.retrieve(record.stripeId, {}, requestOptions);
        const itemId = stripeSubscription.items.data[0]?.id;
        if (!itemId) {
            throw new BadRequestException('Subscription has no items');
        }

        await this.stripeService.subscriptionItem.update(itemId, { quantity }, requestOptions);

        const refreshed = await this.stripeService.subscription.retrieve(record.stripeId, {}, requestOptions);
        return subscriptionRepository.save(
            mapStripeSubscriptionToRecord(refreshed, record.billableId, record.name, record.id),
        );
    }

    public async reportUsage(
        params: Stripe.Billing.MeterEventCreateParams,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.Billing.MeterEvent> {
        return this.stripeService.meterEvent.create(params, requestOptions);
    }

    public async syncFromStripe(
        record: SubscriptionRecord,
        subscriptionRepository: SubscriptionRepository,
        requestOptions?: CashierRequestOptions,
    ): Promise<SubscriptionRecord> {
        const stripeSubscription = await this.stripeService.subscription.retrieve(
            record.stripeId,
            {},
            requestOptions,
        );
        return subscriptionRepository.save(
            mapStripeSubscriptionToRecord(stripeSubscription, record.billableId, record.name, record.id),
        );
    }
}