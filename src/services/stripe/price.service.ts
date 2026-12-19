import Stripe from 'stripe';
import { BadRequestException, Injectable } from '@nestjs/common';
import { BaseService } from './base.service';
import { convertObjectToString } from '../../utils';
import { CashierRequestOptions } from '../../interfaces/cashier-request-options.interface';

@Injectable()
export class PriceService extends BaseService {
    public async create(
        options: Stripe.PriceCreateParams = {} as Stripe.PriceCreateParams,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.Price> {
        const currencySource = options.currency ?? this.configService.defaultCurrency;
        if (!currencySource) {
            throw new BadRequestException('Currency is required');
        }
        const currency = currencySource.toLowerCase();
        if (!/^[a-z]{3}$/.test(currency)) {
            throw new BadRequestException('Invalid currency');
        }
        return this.invokeApi(
            this.stripe.prices.create.bind(this.stripe.prices),
            [{ ...options, currency }],
            requestOptions,
        );
    }

    public async update(
        priceId: string,
        options: Stripe.PriceUpdateParams = {} as Stripe.PriceUpdateParams,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.Price> {
        if (!priceId) {
            throw new BadRequestException('Price id is required');
        }
        return this.invokeApi(
            this.stripe.prices.update.bind(this.stripe.prices),
            [priceId, options],
            requestOptions,
        );
    }

    public async retrieve(priceId: string, requestOptions?: CashierRequestOptions): Promise<Stripe.Price> {
        if (!priceId) {
            throw new BadRequestException('Price id is required');
        }
        return this.invokeApi(this.stripe.prices.retrieve.bind(this.stripe.prices), [priceId], requestOptions);
    }

    public async list(
        options: Stripe.PriceListParams = {} as Stripe.PriceListParams,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.ApiList<Stripe.Price>> {
        return this.invokeApi(this.stripe.prices.list.bind(this.stripe.prices), [options], requestOptions);
    }

    public async search(
        query: object,
        options: object = {},
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.ApiSearchResult<Stripe.Price>> {
        if (!query) {
            throw new BadRequestException('Query is required');
        }
        const queryStr = convertObjectToString(query);
        return this.invokeApi(
            this.stripe.prices.search.bind(this.stripe.prices),
            [{ query: queryStr, ...options }],
            requestOptions,
        );
    }
}