import Stripe from 'stripe';
import { BaseService } from './base.service';
import { BadRequestException, Injectable } from '@nestjs/common';
import { CashierRequestOptions } from '../../interfaces/cashier-request-options.interface';

@Injectable()
export class AccountService extends BaseService {

    public async create(
        options: Stripe.AccountCreateParams = {} as Stripe.AccountCreateParams,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.Account> {
        return this.invokeApi(
            this.stripe.accounts.create.bind(this.stripe.accounts),
            [options],
            requestOptions,
            'platform',
        );
    }

    public async createExpress(
        options: Stripe.AccountCreateParams = {} as Stripe.AccountCreateParams,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.Account> {
        return this.create({ type: 'express', ...options }, requestOptions);
    }

    public async update(
        accountId: string,
        options: Stripe.AccountUpdateParams = {} as Stripe.AccountUpdateParams,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.Account> {
        if (!accountId) {
            throw new BadRequestException('Account ID is required');
        }
        return this.invokeApi(
            this.stripe.accounts.update.bind(this.stripe.accounts),
            [accountId, options],
            requestOptions,
            'platform',
        );
    }

    public async retrieve(
        accountId: string,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.Account> {
        if (!accountId) {
            throw new BadRequestException('Account ID is required');
        }
        return this.invokeApi(
            this.stripe.accounts.retrieve.bind(this.stripe.accounts),
            [accountId],
            requestOptions,
            'platform',
        );
    }

    public isOnboardingComplete(account: Stripe.Account): boolean {
        return Boolean(account.details_submitted && account.charges_enabled);
    }

    public async isOnboardingCompleteById(accountId: string): Promise<boolean> {
        const account = await this.retrieve(accountId);
        return this.isOnboardingComplete(account);
    }
}