import { Injectable } from '@nestjs/common';
import Stripe from 'stripe';
import { BillableEntity } from '../../billable/interfaces/billable-fields.interface';
import { requireStripeId } from '../../billable/utils/billable-status.util';
import { CashierRequestOptions } from '../../interfaces/cashier-request-options.interface';
import { StripeService } from '../../services/stripe.service';
import { customerTaxIdParams } from '../utils/automatic-tax.util';

@Injectable()
export class BillableTaxService {
    constructor(private readonly stripeService: StripeService) {}

    public async addTaxId(
        billable: BillableEntity,
        type: Stripe.TaxIdCreateParams.Type,
        value: string,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.TaxId> {
        return this.stripeService.taxId.create(
            requireStripeId(billable),
            customerTaxIdParams(type, value),
            requestOptions,
        );
    }

    public async listTaxIds(
        billable: BillableEntity,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.ApiList<Stripe.TaxId>> {
        return this.stripeService.taxId.list(requireStripeId(billable), requestOptions);
    }

    public async removeTaxId(
        billable: BillableEntity,
        taxIdId: string,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.DeletedTaxId> {
        return this.stripeService.taxId.del(requireStripeId(billable), taxIdId, requestOptions);
    }
}