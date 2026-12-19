import { BadRequestException, Injectable } from '@nestjs/common';
import Stripe from 'stripe';
import { BaseService } from './base.service';
import { CashierRequestOptions } from '../../interfaces/cashier-request-options.interface';

@Injectable()
export class SetupIntentService extends BaseService {
    public async create(
        options: Stripe.SetupIntentCreateParams = {} as Stripe.SetupIntentCreateParams,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.SetupIntent> {
        return this.invokeApi(
            this.stripe.setupIntents.create.bind(this.stripe.setupIntents),
            [options],
            requestOptions,
        );
    }

    public async update(
        setupIntentId: string,
        options: Stripe.SetupIntentUpdateParams = {} as Stripe.SetupIntentUpdateParams,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.SetupIntent> {
        if (!setupIntentId) {
            throw new BadRequestException('Setup intent ID is required');
        }
        return this.invokeApi(
            this.stripe.setupIntents.update.bind(this.stripe.setupIntents),
            [setupIntentId, options],
            requestOptions,
        );
    }

    public async retrieve(setupIntentId: string, requestOptions?: CashierRequestOptions): Promise<Stripe.SetupIntent> {
        if (!setupIntentId) {
            throw new BadRequestException('Setup intent ID is required');
        }
        return this.invokeApi(
            this.stripe.setupIntents.retrieve.bind(this.stripe.setupIntents),
            [setupIntentId],
            requestOptions,
        );
    }

    public async list(
        options: Stripe.SetupIntentListParams = {} as Stripe.SetupIntentListParams,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.ApiList<Stripe.SetupIntent>> {
        return this.invokeApi(
            this.stripe.setupIntents.list.bind(this.stripe.setupIntents),
            [options],
            requestOptions,
        );
    }

    public async cancel(
        setupIntentId: string,
        options: Stripe.SetupIntentCancelParams = {} as Stripe.SetupIntentCancelParams,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.SetupIntent> {
        if (!setupIntentId) {
            throw new BadRequestException('Setup intent ID is required');
        }
        return this.invokeApi(
            this.stripe.setupIntents.cancel.bind(this.stripe.setupIntents),
            [setupIntentId, options],
            requestOptions,
        );
    }

    public async confirm(
        setupIntentId: string,
        options: Stripe.SetupIntentConfirmParams = {} as Stripe.SetupIntentConfirmParams,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.SetupIntent> {
        if (!setupIntentId) {
            throw new BadRequestException('Setup intent ID is required');
        }
        return this.invokeApi(
            this.stripe.setupIntents.confirm.bind(this.stripe.setupIntents),
            [setupIntentId, options],
            requestOptions,
        );
    }

    public async verifyMicrodeposits(
        setupIntentId: string,
        options: Stripe.SetupIntentVerifyMicrodepositsParams = {} as Stripe.SetupIntentVerifyMicrodepositsParams,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.SetupIntent> {
        if (!setupIntentId) {
            throw new BadRequestException('Setup intent ID is required');
        }
        return this.invokeApi(
            this.stripe.setupIntents.verifyMicrodeposits.bind(this.stripe.setupIntents),
            [setupIntentId, options],
            requestOptions,
        );
    }
}