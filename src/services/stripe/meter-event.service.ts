import Stripe from 'stripe';
import { BadRequestException, Injectable } from '@nestjs/common';
import { CashierRequestOptions } from '../../interfaces/cashier-request-options.interface';
import { BaseService } from './base.service';

@Injectable()
export class MeterEventService extends BaseService {
    public async create(
        params: Stripe.Billing.MeterEventCreateParams,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.Billing.MeterEvent> {
        if (!params.event_name) {
            throw new BadRequestException('event_name is required');
        }
        return this.invokeApi(
            this.stripe.billing.meterEvents.create.bind(this.stripe.billing.meterEvents),
            [params],
            requestOptions,
        );
    }
}