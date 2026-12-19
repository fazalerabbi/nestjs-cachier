import Stripe from 'stripe';
import { BadRequestException, Injectable } from '@nestjs/common';
import { CashierRequestOptions } from '../../interfaces/cashier-request-options.interface';
import { BaseService } from './base.service';

@Injectable()
export class PaymentMethodService extends BaseService {
    public async attach(
        paymentMethodId: string,
        params: Stripe.PaymentMethodAttachParams,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.PaymentMethod> {
        if (!paymentMethodId) {
            throw new BadRequestException('Payment method ID is required');
        }
        if (!params?.customer) {
            throw new BadRequestException('Customer is required');
        }
        return this.invokeApi(
            this.stripe.paymentMethods.attach.bind(this.stripe.paymentMethods),
            [paymentMethodId, params],
            requestOptions,
        );
    }

    public async detach(
        paymentMethodId: string,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.PaymentMethod> {
        if (!paymentMethodId) {
            throw new BadRequestException('Payment method ID is required');
        }
        return this.invokeApi(
            this.stripe.paymentMethods.detach.bind(this.stripe.paymentMethods),
            [paymentMethodId],
            requestOptions,
        );
    }

    public async retrieve(
        paymentMethodId: string,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.PaymentMethod> {
        if (!paymentMethodId) {
            throw new BadRequestException('Payment method ID is required');
        }
        return this.invokeApi(
            this.stripe.paymentMethods.retrieve.bind(this.stripe.paymentMethods),
            [paymentMethodId],
            requestOptions,
        );
    }

    public async list(
        params: Stripe.PaymentMethodListParams,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.ApiList<Stripe.PaymentMethod>> {
        if (!params?.customer) {
            throw new BadRequestException('Customer is required');
        }
        return this.invokeApi(
            this.stripe.paymentMethods.list.bind(this.stripe.paymentMethods),
            [params],
            requestOptions,
        );
    }

    public async update(
        paymentMethodId: string,
        params: Stripe.PaymentMethodUpdateParams,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.PaymentMethod> {
        if (!paymentMethodId) {
            throw new BadRequestException('Payment method ID is required');
        }
        return this.invokeApi(
            this.stripe.paymentMethods.update.bind(this.stripe.paymentMethods),
            [paymentMethodId, params],
            requestOptions,
        );
    }
}