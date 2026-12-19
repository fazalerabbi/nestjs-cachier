import Stripe from 'stripe';
import { BadRequestException, Injectable } from '@nestjs/common';
import { CashierRequestOptions } from '../../interfaces/cashier-request-options.interface';
import { BaseService } from './base.service';

@Injectable()
export class SubscriptionItemService extends BaseService {
    public async update(
        subscriptionItemId: string,
        params: Stripe.SubscriptionItemUpdateParams,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.SubscriptionItem> {
        if (!subscriptionItemId) {
            throw new BadRequestException('Subscription item ID is required');
        }
        return this.invokeApi(
            this.stripe.subscriptionItems.update.bind(this.stripe.subscriptionItems),
            [subscriptionItemId, params],
            requestOptions,
        );
    }
}