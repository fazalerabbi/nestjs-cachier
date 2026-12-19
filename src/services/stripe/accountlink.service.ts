import Stripe from 'stripe';
import { BaseService } from './base.service';
import { BadRequestException, Injectable } from '@nestjs/common';
import { CashierRequestOptions } from '../../interfaces/cashier-request-options.interface';

@Injectable()
export class AccountLinkService extends BaseService {

    public async create(
        accountId: string,
        options: Omit<Stripe.AccountLinkCreateParams, 'account'> = {} as Omit<Stripe.AccountLinkCreateParams, 'account'>,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.AccountLink> {
        if (!accountId) {
            throw new BadRequestException('Account ID is required');
        }
        return this.invokeApi(
            this.stripe.accountLinks.create.bind(this.stripe.accountLinks),
            [{ ...options, account: accountId }],
            requestOptions,
            'platform',
        );
    }

    public async createOnboardingLink(
        accountId: string,
        refreshUrl: string,
        returnUrl: string,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.AccountLink> {
        return this.create(
            accountId,
            {
                refresh_url: refreshUrl,
                return_url: returnUrl,
                type: 'account_onboarding',
            },
            requestOptions,
        );
    }

    public async createAccountUpdateLink(
        accountId: string,
        refreshUrl: string,
        returnUrl: string,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.AccountLink> {
        return this.create(
            accountId,
            {
                refresh_url: refreshUrl,
                return_url: returnUrl,
                type: 'account_update',
            },
            requestOptions,
        );
    }
}