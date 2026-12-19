import Stripe from 'stripe';
import { BadRequestException, Injectable } from '@nestjs/common';
import { CashierRequestOptions } from '../../interfaces/cashier-request-options.interface';
import { BaseService } from './base.service';

@Injectable()
export class TaxIdService extends BaseService {
    public async create(
        customerId: string,
        params: Stripe.TaxIdCreateParams,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.TaxId> {
        if (!customerId) {
            throw new BadRequestException('Customer ID is required');
        }
        return this.invokeApi(
            this.stripe.customers.createTaxId.bind(this.stripe.customers),
            [customerId, params],
            requestOptions,
        );
    }

    public async list(customerId: string, requestOptions?: CashierRequestOptions): Promise<Stripe.ApiList<Stripe.TaxId>> {
        if (!customerId) {
            throw new BadRequestException('Customer ID is required');
        }
        return this.invokeApi(
            this.stripe.customers.listTaxIds.bind(this.stripe.customers),
            [customerId],
            requestOptions,
        );
    }

    public async del(
        customerId: string,
        taxIdId: string,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.DeletedTaxId> {
        if (!customerId || !taxIdId) {
            throw new BadRequestException('Customer ID and tax ID are required');
        }
        return this.invokeApi(
            this.stripe.customers.deleteTaxId.bind(this.stripe.customers),
            [customerId, taxIdId],
            requestOptions,
        );
    }
}