import { Injectable } from '@nestjs/common';
import Stripe from 'stripe';
import { BillableEntity } from '../../billable/interfaces/billable-fields.interface';
import { requireStripeId } from '../../billable/utils/billable-status.util';
import { CashierRequestOptions } from '../../interfaces/cashier-request-options.interface';
import { StripeService } from '../../services/stripe.service';

@Injectable()
export class BillableChargeService {
    constructor(private readonly stripeService: StripeService) {}

    public async createCharge(
        billable: BillableEntity,
        params: Omit<Stripe.ChargeCreateParams, 'customer'> & { customer?: string },
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.Charge> {
        return this.stripeService.charge.create(
            { customer: requireStripeId(billable), ...params },
            requestOptions,
        );
    }

    public async createRefund(
        params: Stripe.RefundCreateParams,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.Refund> {
        return this.stripeService.refund.create(params, requestOptions);
    }
}