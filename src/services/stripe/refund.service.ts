import Stripe from 'stripe';
import { BadRequestException, Injectable } from '@nestjs/common';
import { CashierRequestOptions } from '../../interfaces/cashier-request-options.interface';
import { BaseService } from './base.service';

@Injectable()
export class RefundService extends BaseService {
    public async create(
        params: Stripe.RefundCreateParams = {},
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.Refund> {
        return this.invokeApi(this.stripe.refunds.create.bind(this.stripe.refunds), [params], requestOptions);
    }

    public async retrieve(refundId: string, requestOptions?: CashierRequestOptions): Promise<Stripe.Refund> {
        if (!refundId) {
            throw new BadRequestException('Refund ID is required');
        }
        return this.invokeApi(this.stripe.refunds.retrieve.bind(this.stripe.refunds), [refundId], requestOptions);
    }
}