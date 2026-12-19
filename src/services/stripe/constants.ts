import Stripe from 'stripe';
import { StripeService } from '../stripe.service';
import { CustomerService } from './customer.service';
import { PriceService } from './price.service';
import { ProductService } from './product.service';
import { SubscriptionService } from './subscription.service';
import { ConfigService } from '../config.service';
import { SetupIntentService } from './setupintent.service';
import { AccountService } from './account.service';
import { AccountLinkService } from './accountlink.service';
import { PaymentMethodService } from './payment-method.service';
import { PaymentIntentService } from './payment-intent.service';
import { BillingPortalService } from './billing-portal.service';
import { CheckoutSessionService } from './checkout-session.service';
import { ChargeService } from './charge.service';
import { RefundService } from './refund.service';
import { InvoiceService } from './invoice.service';
import { CouponService } from './coupon.service';
import { PromotionCodeService } from './promotion-code.service';
import { TaxIdService } from './tax-id.service';
import { MeterEventService } from './meter-event.service';
import { SubscriptionItemService } from './subscription-item.service';
import { NestjsCashierModuleOptions } from '../../interfaces';
import { STRIPE_CLIENT } from '../../tokens/stripe-client.token';

export const mockNestjsCashierModuleOptions: NestjsCashierModuleOptions = {
    secret: 'test-key',
    key: 'pk_test',
};

export const TestModuleMetaData = {
    providers: [
        StripeService,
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
        {
            provide: ConfigService,
            useFactory: () => new ConfigService(mockNestjsCashierModuleOptions),
        },
        {
            provide: STRIPE_CLIENT,
            useFactory: () => new Stripe(mockNestjsCashierModuleOptions.secret),
        },
    ],
};