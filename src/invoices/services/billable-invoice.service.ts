import { Injectable } from '@nestjs/common';
import Stripe from 'stripe';
import { BillableEntity } from '../../billable/interfaces/billable-fields.interface';
import { requireStripeId } from '../../billable/utils/billable-status.util';
import { CashierRequestOptions } from '../../interfaces/cashier-request-options.interface';
import { StripeService } from '../../services/stripe.service';
import { getInvoiceUrls } from '../utils/invoice-url.util';

@Injectable()
export class BillableInvoiceService {
    constructor(private readonly stripeService: StripeService) {}

    public async listForBillable(
        billable: BillableEntity,
        params: Omit<Stripe.InvoiceListParams, 'customer'> = {},
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.ApiList<Stripe.Invoice>> {
        return this.stripeService.invoice.list(
            { customer: requireStripeId(billable), ...params },
            requestOptions,
        );
    }

    public async upcomingForBillable(
        billable: BillableEntity,
        params: Omit<Stripe.InvoiceRetrieveUpcomingParams, 'customer'> = {},
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.Invoice> {
        return this.stripeService.invoice.retrieveUpcoming(
            { customer: requireStripeId(billable), ...params },
            requestOptions,
        );
    }

    public async previewSubscriptionChange(
        params: Stripe.InvoiceCreatePreviewParams,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.Invoice> {
        return this.stripeService.invoice.createPreview(params, requestOptions);
    }

    public getInvoiceUrls(invoice: Stripe.Invoice) {
        return getInvoiceUrls(invoice);
    }

    /** Retry a failed/open invoice (SCA may require additional customer action). */
    public async payInvoice(
        invoiceId: string,
        params: Stripe.InvoicePayParams = {},
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.Invoice> {
        return this.stripeService.invoice.pay(invoiceId, params, requestOptions);
    }
}