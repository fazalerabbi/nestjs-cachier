import Stripe from 'stripe';
import { BadRequestException, Injectable } from '@nestjs/common';
import { BaseService } from './base.service';
import { convertObjectToString } from '../../utils';
import { CashierRequestOptions } from '../../interfaces/cashier-request-options.interface';

@Injectable()
export class SubscriptionService extends BaseService {

    public async create(
        options: Stripe.SubscriptionCreateParams = {} as Stripe.SubscriptionCreateParams,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.Subscription> {
        if (!options.customer) {
            throw new BadRequestException('Customer is required');
        }
        return this.invokeApi(
            this.stripe.subscriptions.create.bind(this.stripe.subscriptions),
            [options],
            requestOptions,
        );
    }

    public async update(
        subscriptionId: string,
        options: Stripe.SubscriptionUpdateParams = {} as Stripe.SubscriptionUpdateParams,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.Subscription> {
        if (!subscriptionId) {
            throw new BadRequestException('Subscription ID is required');
        }
        return this.invokeApi(
            this.stripe.subscriptions.update.bind(this.stripe.subscriptions),
            [subscriptionId, options],
            requestOptions,
        );
    }

    public async retrieve(
        subscriptionId: string,
        params: Stripe.SubscriptionRetrieveParams = {},
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.Subscription> {
        if (!subscriptionId) {
            throw new BadRequestException('Subscription ID is required');
        }
        return this.invokeApi(
            this.stripe.subscriptions.retrieve.bind(this.stripe.subscriptions),
            [subscriptionId, params],
            requestOptions,
        );
    }

    public async list(
        options: Stripe.SubscriptionListParams = {} as Stripe.SubscriptionListParams,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.ApiList<Stripe.Subscription>> {
        return this.invokeApi(
            this.stripe.subscriptions.list.bind(this.stripe.subscriptions),
            [options],
            requestOptions,
        );
    }

    public async cancel(
        subscriptionId: string,
        options: Stripe.SubscriptionCancelParams = {} as Stripe.SubscriptionCancelParams,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.Subscription> {
        if (!subscriptionId) {
            throw new BadRequestException('Subscription ID is required');
        }
        return this.invokeApi(
            this.stripe.subscriptions.cancel.bind(this.stripe.subscriptions),
            [subscriptionId, options],
            requestOptions,
        );
    }

    public async pause(
        subscriptionId: string,
        options: Stripe.SubscriptionUpdateParams = {} as Stripe.SubscriptionUpdateParams,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.Subscription> {
        if (!subscriptionId) {
            throw new BadRequestException('Subscription ID is required');
        }
        const pauseCollection = options.pause_collection ?? { behavior: 'void' as const };
        return this.invokeApi(
            this.stripe.subscriptions.update.bind(this.stripe.subscriptions),
            [subscriptionId, { ...options, pause_collection: pauseCollection }],
            requestOptions,
        );
    }

    public async resume(
        subscriptionId: string,
        options: Stripe.SubscriptionResumeParams = {} as Stripe.SubscriptionResumeParams,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.Subscription> {
        if (!subscriptionId) {
            throw new BadRequestException('Subscription ID is required');
        }
        return this.invokeApi(
            this.stripe.subscriptions.resume.bind(this.stripe.subscriptions),
            [subscriptionId, options],
            requestOptions,
        );
    }

    public async search(
        query: object,
        options: object = {},
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.ApiSearchResult<Stripe.Subscription>> {
        if (!query) {
            throw new BadRequestException('Query is required');
        }
        const queryStr = convertObjectToString(query);
        return this.invokeApi(
            this.stripe.subscriptions.search.bind(this.stripe.subscriptions),
            [{ query: queryStr, ...options }],
            requestOptions,
        );
    }
}