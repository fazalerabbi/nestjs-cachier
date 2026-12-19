import { Injectable } from '@nestjs/common';
import Stripe from 'stripe';
import { CashierRequestOptions } from '../../interfaces/cashier-request-options.interface';
import { StripeService } from '../../services/stripe.service';
import { BillableEntity } from '../interfaces/billable-fields.interface';
import { BillableRepository } from '../interfaces/billable-repository.interface';
import {
    applyStripeCustomerToBillable,
    toCustomerCreateParams,
    toCustomerUpdateParams,
} from '../utils/billable-customer-params.util';
import { hasStripeId, onTrial, requireStripeId } from '../utils/billable-status.util';

@Injectable()
export class BillableService {
    constructor(private readonly stripeService: StripeService) {}

    hasStripeId(entity: BillableEntity): boolean {
        return hasStripeId(entity);
    }

    stripeId(entity: BillableEntity): string {
        return requireStripeId(entity);
    }

    onTrial(entity: BillableEntity, now?: Date): boolean {
        return onTrial(entity, now);
    }

    /**
     * Create a Stripe customer when missing, persist `stripeId`, and return the updated entity.
     */
    async ensureStripeCustomer<T extends BillableEntity>(
        entity: T,
        repository: BillableRepository<T>,
        requestOptions?: CashierRequestOptions,
    ): Promise<T> {
        if (hasStripeId(entity)) {
            return entity;
        }

        const customer = await this.stripeService.customer.create(
            toCustomerCreateParams(entity),
            requestOptions,
        );

        entity.stripeId = customer.id;
        return repository.save(entity);
    }

    /**
     * Push billable name/email to the linked Stripe customer.
     */
    async syncBillableToStripe<T extends BillableEntity>(
        entity: T,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.Customer> {
        const customerId = requireStripeId(entity);
        return this.stripeService.customer.update(
            customerId,
            toCustomerUpdateParams(entity),
            requestOptions,
        );
    }

    /**
     * Pull Stripe customer fields onto the billable entity and persist.
     */
    async refreshBillableFromStripe<T extends BillableEntity>(
        entity: T,
        repository: BillableRepository<T>,
        requestOptions?: CashierRequestOptions,
    ): Promise<T> {
        const customerId = requireStripeId(entity);
        const customer = await this.stripeService.customer.retrieve(
            customerId,
            { expand: ['invoice_settings.default_payment_method'] },
            requestOptions,
        );

        if ('deleted' in customer && customer.deleted) {
            entity.stripeId = null;
            entity.pmType = null;
            entity.pmLastFour = null;
            return repository.save(entity);
        }

        applyStripeCustomerToBillable(entity, customer as Stripe.Customer);
        return repository.save(entity);
    }

    public async listPaymentMethods(
        entity: BillableEntity,
        params: Omit<Stripe.PaymentMethodListParams, 'customer'> = { type: 'card' },
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.ApiList<Stripe.PaymentMethod>> {
        return this.stripeService.paymentMethod.list(
            {
                customer: requireStripeId(entity),
                ...params,
            },
            requestOptions,
        );
    }

    public async attachPaymentMethod(
        entity: BillableEntity,
        paymentMethodId: string,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.PaymentMethod> {
        return this.stripeService.paymentMethod.attach(
            paymentMethodId,
            { customer: requireStripeId(entity) },
            requestOptions,
        );
    }

    public async deletePaymentMethod(
        paymentMethodId: string,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.PaymentMethod> {
        return this.stripeService.paymentMethod.detach(paymentMethodId, requestOptions);
    }

    public async updateDefaultPaymentMethod<T extends BillableEntity>(
        entity: T,
        repository: BillableRepository<T>,
        paymentMethodId: string,
        requestOptions?: CashierRequestOptions,
    ): Promise<T> {
        const customerId = requireStripeId(entity);
        await this.stripeService.customer.update(
            customerId,
            {
                invoice_settings: {
                    default_payment_method: paymentMethodId,
                },
            },
            requestOptions,
        );

        return this.refreshBillableFromStripe(entity, repository, requestOptions);
    }

    public async createBillingPortalSession(
        entity: BillableEntity,
        returnUrl: string,
        params: Omit<Stripe.BillingPortal.SessionCreateParams, 'customer' | 'return_url'> = {},
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.BillingPortal.Session> {
        return this.stripeService.billingPortal.createSession(
            {
                customer: requireStripeId(entity),
                return_url: returnUrl,
                ...params,
            },
            requestOptions,
        );
    }

    public async createSetupIntent(
        entity: BillableEntity,
        params: Omit<Stripe.SetupIntentCreateParams, 'customer'> = {},
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.SetupIntent> {
        return this.stripeService.setupIntent.create(
            {
                customer: requireStripeId(entity),
                ...params,
            },
            requestOptions,
        );
    }

    public async createPaymentIntent(
        entity: BillableEntity,
        params: Omit<Stripe.PaymentIntentCreateParams, 'customer'>,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.PaymentIntent> {
        return this.stripeService.paymentIntent.create(
            {
                customer: requireStripeId(entity),
                ...params,
            },
            requestOptions,
        );
    }

    /**
     * Confirm an off-session charge using the customer's default payment method.
     */
    public async chargeOffSession(
        entity: BillableEntity,
        params: Omit<Stripe.PaymentIntentCreateParams, 'customer' | 'confirm' | 'off_session'> &
            Pick<Stripe.PaymentIntentCreateParams, 'amount' | 'currency'>,
        requestOptions?: CashierRequestOptions,
    ): Promise<Stripe.PaymentIntent> {
        return this.stripeService.paymentIntent.create(
            {
                customer: requireStripeId(entity),
                off_session: true,
                confirm: true,
                ...params,
            },
            requestOptions,
        );
    }
}