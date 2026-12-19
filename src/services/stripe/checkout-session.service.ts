import Stripe from 'stripe';
import { BadRequestException, Injectable } from '@nestjs/common';
import { CashierRequestOptions } from '../../interfaces/cashier-request-options.interface';
import { BaseService } from './base.service';

@Injectable()
export class CheckoutSessionService extends BaseService {
    public async create(
        params: Stripe.Checkout.SessionCreateParams,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.Checkout.Session> {
        if (!params.mode) {
            throw new BadRequestException('Checkout mode is required');
        }
        return this.invokeApi(
            this.stripe.checkout.sessions.create.bind(this.stripe.checkout.sessions),
            [params],
            requestOptions,
        );
    }

    public async retrieve(
        sessionId: string,
        params: Stripe.Checkout.SessionRetrieveParams = {},
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.Checkout.Session> {
        if (!sessionId) {
            throw new BadRequestException('Checkout session ID is required');
        }
        return this.invokeApi(
            this.stripe.checkout.sessions.retrieve.bind(this.stripe.checkout.sessions),
            [sessionId, params],
            requestOptions,
        );
    }

    public async expire(sessionId: string, requestOptions?: CashierRequestOptions): Promise<Stripe.Checkout.Session> {
        if (!sessionId) {
            throw new BadRequestException('Checkout session ID is required');
        }
        return this.invokeApi(
            this.stripe.checkout.sessions.expire.bind(this.stripe.checkout.sessions),
            [sessionId],
            requestOptions,
        );
    }
}