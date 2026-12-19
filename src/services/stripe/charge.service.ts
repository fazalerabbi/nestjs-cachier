import Stripe from 'stripe';
import { BadRequestException, Injectable } from '@nestjs/common';
import { CashierRequestOptions } from '../../interfaces/cashier-request-options.interface';
import { BaseService } from './base.service';

@Injectable()
export class ChargeService extends BaseService {
    public async create(
        params: Stripe.ChargeCreateParams,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.Charge> {
        if (params.amount == null || !params.currency) {
            throw new BadRequestException('amount and currency are required');
        }
        return this.invokeApi(this.stripe.charges.create.bind(this.stripe.charges), [params], requestOptions);
    }

    public async retrieve(chargeId: string, requestOptions?: CashierRequestOptions): Promise<Stripe.Charge> {
        if (!chargeId) {
            throw new BadRequestException('Charge ID is required');
        }
        return this.invokeApi(this.stripe.charges.retrieve.bind(this.stripe.charges), [chargeId], requestOptions);
    }
}