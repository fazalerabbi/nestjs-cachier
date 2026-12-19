import Stripe from 'stripe';
import { BadRequestException, Injectable } from '@nestjs/common';
import { CashierRequestOptions } from '../../interfaces/cashier-request-options.interface';
import { BaseService } from './base.service';

@Injectable()
export class BillingPortalService extends BaseService {
    public async createSession(
        params: Stripe.BillingPortal.SessionCreateParams,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.BillingPortal.Session> {
        if (!params?.customer) {
            throw new BadRequestException('Customer is required');
        }
        if (!params?.return_url) {
            throw new BadRequestException('return_url is required');
        }
        return this.invokeApi(
            this.stripe.billingPortal.sessions.create.bind(this.stripe.billingPortal.sessions),
            [params],
            requestOptions,
        );
    }
}