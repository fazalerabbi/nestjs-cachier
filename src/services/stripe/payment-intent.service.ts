import Stripe from 'stripe';
import { BadRequestException, Injectable } from '@nestjs/common';
import { CashierRequestOptions } from '../../interfaces/cashier-request-options.interface';
import { BaseService } from './base.service';

@Injectable()
export class PaymentIntentService extends BaseService {
    public async create(
        params: Stripe.PaymentIntentCreateParams = {} as Stripe.PaymentIntentCreateParams,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.PaymentIntent> {
        return this.invokeApi(
            this.stripe.paymentIntents.create.bind(this.stripe.paymentIntents),
            [params],
            requestOptions,
        );
    }

    public async update(
        paymentIntentId: string,
        params: Stripe.PaymentIntentUpdateParams = {} as Stripe.PaymentIntentUpdateParams,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.PaymentIntent> {
        if (!paymentIntentId) {
            throw new BadRequestException('Payment intent ID is required');
        }
        return this.invokeApi(
            this.stripe.paymentIntents.update.bind(this.stripe.paymentIntents),
            [paymentIntentId, params],
            requestOptions,
        );
    }

    public async retrieve(
        paymentIntentId: string,
        params: Stripe.PaymentIntentRetrieveParams = {} as Stripe.PaymentIntentRetrieveParams,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.PaymentIntent> {
        if (!paymentIntentId) {
            throw new BadRequestException('Payment intent ID is required');
        }
        return this.invokeApi(
            this.stripe.paymentIntents.retrieve.bind(this.stripe.paymentIntents),
            [paymentIntentId, params],
            requestOptions,
        );
    }

    public async confirm(
        paymentIntentId: string,
        params: Stripe.PaymentIntentConfirmParams = {} as Stripe.PaymentIntentConfirmParams,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.PaymentIntent> {
        if (!paymentIntentId) {
            throw new BadRequestException('Payment intent ID is required');
        }
        return this.invokeApi(
            this.stripe.paymentIntents.confirm.bind(this.stripe.paymentIntents),
            [paymentIntentId, params],
            requestOptions,
        );
    }

    public async cancel(
        paymentIntentId: string,
        params: Stripe.PaymentIntentCancelParams = {} as Stripe.PaymentIntentCancelParams,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.PaymentIntent> {
        if (!paymentIntentId) {
            throw new BadRequestException('Payment intent ID is required');
        }
        return this.invokeApi(
            this.stripe.paymentIntents.cancel.bind(this.stripe.paymentIntents),
            [paymentIntentId, params],
            requestOptions,
        );
    }

    public async capture(
        paymentIntentId: string,
        params: Stripe.PaymentIntentCaptureParams = {} as Stripe.PaymentIntentCaptureParams,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.PaymentIntent> {
        if (!paymentIntentId) {
            throw new BadRequestException('Payment intent ID is required');
        }
        return this.invokeApi(
            this.stripe.paymentIntents.capture.bind(this.stripe.paymentIntents),
            [paymentIntentId, params],
            requestOptions,
        );
    }
}