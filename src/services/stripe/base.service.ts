import Stripe from 'stripe';
import { HttpException, Inject } from '@nestjs/common';
import { ConfigService } from '../config.service';
import { STRIPE_CLIENT } from '../../tokens/stripe-client.token';
import { CashierRequestOptions } from '../../interfaces/cashier-request-options.interface';
import { mapStripeError } from '../../utils/stripe-error.util';

export type ConnectRequestScope = 'connect' | 'platform';

export class BaseService {
    protected stripe: Stripe;

    constructor(
        @Inject(ConfigService) protected readonly configService: ConfigService,
        @Inject(STRIPE_CLIENT) stripe: Stripe,
    ) {
        this.stripe = stripe;
    }

    /**
     * Merges module `connectAccountId` with per-request `stripeAccount` for Connect direct charges.
     * Platform-scoped calls (e.g. `accounts.create`) should use scope `platform`.
     */
    protected resolveRequestOptions(
        requestOptions: CashierRequestOptions | undefined,
        scope: ConnectRequestScope,
    ): Stripe.RequestOptions | undefined {
        const perRequestStripeAccount =
            requestOptions != null ? requestOptions.stripeAccount : undefined;
        const stripeAccount =
            perRequestStripeAccount ??
            (scope === 'connect' ? this.configService.connectAccountId : undefined);

        if (!stripeAccount) {
            return requestOptions;
        }

        return {
            ...requestOptions,
            stripeAccount,
        };
    }

    protected async execute<T>(operation: () => Promise<T>): Promise<T> {
        try {
            return await operation();
        } catch (error) {
            if (error instanceof HttpException) {
                throw error;
            }
            return mapStripeError(error);
        }
    }

    /** Calls a Stripe SDK method without passing `undefined` as request options. */
    protected invokeApi<T>(
        apiMethod: (...args: any[]) => Promise<T>,
        args: unknown[],
        requestOptions?: CashierRequestOptions,
        scope: ConnectRequestScope = 'connect',
    ): Promise<T> {
        const resolved = this.resolveRequestOptions(requestOptions, scope);
        return this.execute(() =>
            resolved !== undefined ? apiMethod(...args, resolved) : apiMethod(...args),
        );
    }
}