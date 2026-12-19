import Stripe from 'stripe';
import { BadRequestException, Injectable } from '@nestjs/common';
import { CashierRequestOptions } from '../../interfaces/cashier-request-options.interface';
import { BaseService } from './base.service';

@Injectable()
export class InvoiceService extends BaseService {
    public async retrieve(
        invoiceId: string,
        params: Stripe.InvoiceRetrieveParams = {},
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.Invoice> {
        if (!invoiceId) {
            throw new BadRequestException('Invoice ID is required');
        }
        return this.invokeApi(
            this.stripe.invoices.retrieve.bind(this.stripe.invoices),
            [invoiceId, params],
            requestOptions,
        );
    }

    public async list(
        params: Stripe.InvoiceListParams = {},
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.ApiList<Stripe.Invoice>> {
        return this.invokeApi(this.stripe.invoices.list.bind(this.stripe.invoices), [params], requestOptions);
    }

    public async retrieveUpcoming(
        params: Stripe.InvoiceRetrieveUpcomingParams,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.Invoice> {
        if (!params.customer) {
            throw new BadRequestException('customer is required');
        }
        return this.invokeApi(
            this.stripe.invoices.retrieveUpcoming.bind(this.stripe.invoices),
            [params],
            requestOptions,
        );
    }

    public async createPreview(
        params: Stripe.InvoiceCreatePreviewParams,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.Invoice> {
        return this.invokeApi(
            this.stripe.invoices.createPreview.bind(this.stripe.invoices),
            [params],
            requestOptions,
        );
    }

    public async pay(
        invoiceId: string,
        params: Stripe.InvoicePayParams = {},
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.Invoice> {
        if (!invoiceId) {
            throw new BadRequestException('Invoice ID is required');
        }
        return this.invokeApi(
            this.stripe.invoices.pay.bind(this.stripe.invoices),
            [invoiceId, params],
            requestOptions,
        );
    }
}