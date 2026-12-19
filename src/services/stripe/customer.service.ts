import Stripe from 'stripe';
import { BadRequestException, Injectable } from '@nestjs/common';
import { convertObjectToString } from '../../utils';
import { CashierRequestOptions } from '../../interfaces/cashier-request-options.interface';
import { BaseService } from './base.service';

@Injectable()
export class CustomerService extends BaseService {

    public async create(
        options: Stripe.CustomerCreateParams = {} as Stripe.CustomerCreateParams,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.Customer> {
        return this.invokeApi(this.stripe.customers.create.bind(this.stripe.customers), [options], requestOptions);
    }

    public async update(
        customerId: string,
        options: Stripe.CustomerUpdateParams = {} as Stripe.CustomerUpdateParams,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.Customer> {
        if (!customerId) {
            throw new BadRequestException('Customer id is required');
        }
        return this.invokeApi(
            this.stripe.customers.update.bind(this.stripe.customers),
            [customerId, options],
            requestOptions,
        );
    }

    public async retrieve(
        customerId: string,
        params: Stripe.CustomerRetrieveParams = {} as Stripe.CustomerRetrieveParams,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.Customer | Stripe.DeletedCustomer> {
        if (!customerId) {
            throw new BadRequestException('Customer id is required');
        }
        return this.invokeApi(
            this.stripe.customers.retrieve.bind(this.stripe.customers),
            [customerId, params],
            requestOptions,
        );
    }

    public async list(
        options: Stripe.CustomerListParams = {} as Stripe.CustomerListParams,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.ApiList<Stripe.Customer>> {
        return this.invokeApi(this.stripe.customers.list.bind(this.stripe.customers), [options], requestOptions);
    }

    public async delete(
        customerId: string,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.DeletedCustomer> {
        if (!customerId) {
            throw new BadRequestException('Customer id is required');
        }
        return this.invokeApi(this.stripe.customers.del.bind(this.stripe.customers), [customerId], requestOptions);
    }

    public async search(
        query: Record<string, unknown>,
        options: Stripe.CustomerSearchParams = {} as Stripe.CustomerSearchParams,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.ApiSearchResult<Stripe.Customer>> {
        if (!query || Object.keys(query).length === 0) {
            throw new BadRequestException('Query is required');
        }
        const queryStr = convertObjectToString(query);
        return this.invokeApi(
            this.stripe.customers.search.bind(this.stripe.customers),
            [{ query: queryStr, ...options }],
            requestOptions,
        );
    }
}