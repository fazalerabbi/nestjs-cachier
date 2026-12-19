import { BaseService } from './base.service';
import Stripe from 'stripe';
import { BadRequestException, Injectable } from '@nestjs/common';
import { convertObjectToString } from '../../utils';
import { CashierRequestOptions } from '../../interfaces/cashier-request-options.interface';

@Injectable()
export class ProductService extends BaseService {
    public async create(
        name: string,
        options: Stripe.ProductCreateParams = {} as Stripe.ProductCreateParams,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.Product> {
        if (!name) {
            throw new BadRequestException('Product name is required');
        }
        if (options && typeof options !== 'object') {
            throw new BadRequestException('Options must be an object');
        }
        return this.invokeApi(
            this.stripe.products.create.bind(this.stripe.products),
            [{ name, ...options }],
            requestOptions,
        );
    }

    public async update(
        productId: string,
        options: Stripe.ProductUpdateParams = {} as Stripe.ProductUpdateParams,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.Product> {
        if (!productId) {
            throw new BadRequestException('Product ID is required');
        }
        if (options && typeof options !== 'object') {
            throw new BadRequestException('Options must be an object');
        }
        return this.invokeApi(
            this.stripe.products.update.bind(this.stripe.products),
            [productId, options],
            requestOptions,
        );
    }

    public async retrieve(productId: string, requestOptions?: CashierRequestOptions): Promise<Stripe.Product> {
        if (!productId) {
            throw new BadRequestException('Product Id is required');
        }
        return this.invokeApi(this.stripe.products.retrieve.bind(this.stripe.products), [productId], requestOptions);
    }

    public async list(
        options: Stripe.ProductListParams = {} as Stripe.ProductListParams,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.ApiList<Stripe.Product>> {
        return this.invokeApi(this.stripe.products.list.bind(this.stripe.products), [options], requestOptions);
    }

    public async delete(productId: string, requestOptions?: CashierRequestOptions): Promise<Stripe.DeletedProduct> {
        if (!productId) {
            throw new BadRequestException('Product Id is required');
        }
        return this.invokeApi(this.stripe.products.del.bind(this.stripe.products), [productId], requestOptions);
    }

    public async search(
        query: object,
        options: object = {},
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.ApiSearchResult<Stripe.Product>> {
        if (!query) {
            throw new BadRequestException('Query is required');
        }
        const queryStr = convertObjectToString(query);
        return this.invokeApi(
            this.stripe.products.search.bind(this.stripe.products),
            [{ query: queryStr, ...options }],
            requestOptions,
        );
    }
}