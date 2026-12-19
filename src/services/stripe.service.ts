import { Injectable, Inject } from '@nestjs/common';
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
} from './stripe';

@Injectable()
export class StripeService {
    constructor(
        @Inject(CustomerService) public customer: CustomerService,
        @Inject(PriceService) public price: PriceService,
        @Inject(ProductService) public product: ProductService,
        @Inject(SubscriptionService) public subscription: SubscriptionService,
        @Inject(SetupIntentService) public setupIntent: SetupIntentService,
        @Inject(PaymentMethodService) public paymentMethod: PaymentMethodService,
        @Inject(PaymentIntentService) public paymentIntent: PaymentIntentService,
        @Inject(BillingPortalService) public billingPortal: BillingPortalService,
        @Inject(AccountService) public account: AccountService,
        @Inject(AccountLinkService) public accountLink: AccountLinkService,
        @Inject(CheckoutSessionService) public checkoutSession: CheckoutSessionService,
        @Inject(ChargeService) public charge: ChargeService,
        @Inject(RefundService) public refund: RefundService,
        @Inject(InvoiceService) public invoice: InvoiceService,
        @Inject(CouponService) public coupon: CouponService,
        @Inject(PromotionCodeService) public promotionCode: PromotionCodeService,
        @Inject(TaxIdService) public taxId: TaxIdService,
        @Inject(MeterEventService) public meterEvent: MeterEventService,
        @Inject(SubscriptionItemService) public subscriptionItem: SubscriptionItemService,
    ) {
    }
}
