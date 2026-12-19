import { Provider } from '@nestjs/common';
import { ConfigService } from '../services/config.service';
import { StripeService } from '../services/stripe.service';
import { NestjsCashierModuleOptions } from '../interfaces';
import {
    AccountLinkService,
    AccountService,
    BillingPortalService,
    ChargeService,
    CheckoutSessionService,
    CouponService,
    CustomerService,
    InvoiceService,
    MeterEventService,
    PaymentIntentService,
    PaymentMethodService,
    PriceService,
    ProductService,
    PromotionCodeService,
    RefundService,
    SetupIntentService,
    SubscriptionItemService,
    SubscriptionService,
    TaxIdService,
} from '../services/stripe';
import { stripeClientProvider } from './stripe-client.provider';

export const configServiceProvider: Provider = {
    provide: ConfigService,
    useFactory: (options: NestjsCashierModuleOptions) => new ConfigService(options),
    inject: ['NESTJS_CASHIER_OPTIONS'],
};

export const cashierCoreProviders: Provider[] = [
    configServiceProvider,
    stripeClientProvider,
    CustomerService,
    PriceService,
    ProductService,
    SubscriptionService,
    SetupIntentService,
    PaymentMethodService,
    PaymentIntentService,
    BillingPortalService,
    AccountService,
    AccountLinkService,
    CheckoutSessionService,
    ChargeService,
    RefundService,
    InvoiceService,
    CouponService,
    PromotionCodeService,
    TaxIdService,
    MeterEventService,
    SubscriptionItemService,
    StripeService,
];