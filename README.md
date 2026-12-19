# @fazalerabbi/nestjs-cashier

Stripe billing for **NestJS** with **[Stripe Connect](https://docs.stripe.com/connect)**: subscriptions, webhooks, checkout, invoices, and billable helpers. Your app owns the database—implement repository interfaces for your ORM.

**Version `0.1.0`** — see [CHANGELOG.md](./CHANGELOG.md).

## Features

- Shared Stripe client via `NestjsCashierModule`
- Connect: `stripeAccount` on seller-scoped calls + destination-charge helpers
- `CashierWebhookModule` with signature verification and handler dispatch
- `BillableService`, `BillableSubscriptionService`, checkout, invoice, charge, and tax services
- Low-level `StripeService` when you need full Stripe param types

## Installation

```bash
npm install @fazalerabbi/nestjs-cashier stripe @nestjs/common @nestjs/core reflect-metadata rxjs
```

---

## Integration guide (recommended order)

Follow these steps in order. For **Connect direct charges**, pass seller scope on each call:

```typescript
const seller = { stripeAccount: 'acct_seller_123' };
```

Omit `seller` when using the **platform** account only, or set a default with `connectAccountId` in module config.

### Step 1 — Enable raw bodies (webhooks)

Required before you register `CashierWebhookModule`.

```typescript
// main.ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { rawBody: true });
  await app.listen(3000);
}
bootstrap();
```

### Step 2 — Register `NestjsCashierModule`

| Option | Description |
|--------|-------------|
| `secret` | Stripe secret key (required) |
| `key` | Publishable key (optional) |
| `webhookSecret` | Signing secret (`whsec_...`) for webhooks |
| `apiVersion` | Stripe API version (default `2024-06-20`) |
| `connectAccountId` | Default connected account for seller-scoped APIs |
| `defaultCurrency` | Default currency for price creation |

```typescript
// app.module.ts
import { Module } from '@nestjs/common';
import { NestjsCashierModule } from '@fazalerabbi/nestjs-cashier';

@Module({
  imports: [
    NestjsCashierModule.forRoot({
      secret: process.env.STRIPE_SECRET!,
      webhookSecret: process.env.STRIPE_WEBHOOK_SECRET,
      connectAccountId: process.env.DEFAULT_STRIPE_ACCOUNT,
    }),
  ],
})
export class AppModule {}
```

Async configuration:

```typescript
import { ConfigModule, ConfigService } from '@nestjs/config';
import { NestjsCashierModule } from '@fazalerabbi/nestjs-cashier';

@Module({
  imports: [
    ConfigModule.forRoot(),
    NestjsCashierModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.getOrThrow('STRIPE_SECRET'),
        webhookSecret: config.get('STRIPE_WEBHOOK_SECRET'),
        connectAccountId: config.get('STRIPE_CONNECT_ACCOUNT'),
      }),
    }),
  ],
})
export class AppModule {}
```

Inject the facade anywhere:

```typescript
import { Injectable } from '@nestjs/common';
import { StripeService } from '@fazalerabbi/nestjs-cashier';

@Injectable()
export class PaymentsFacade {
  constructor(private readonly stripe: StripeService) {}
}
```

### Step 3 — Onboard sellers (Connect, platform APIs)

Platform-only: no `stripeAccount` on account and account-link calls.

```typescript
// Create an Express connected account
const account = await this.stripe.account.createExpress({
  email: 'seller@example.com',
  metadata: { internalSellerId: seller.id },
});

// Onboarding link (redirect seller to Stripe)
const link = await this.stripe.accountLink.createOnboardingLink(
  account.id,
  'https://app.example.com/onboarding/refresh',
  'https://app.example.com/onboarding/return',
);

// return { url: link.url } to the client

const ready = await this.stripe.account.isOnboardingCompleteById(account.id);
```

Persist `account.id` in your database and use it as `stripeAccount` for that seller’s customers and subscriptions.

### Step 4 — Define a billable model and repository

Suggested DB columns: `BILLABLE_COLUMN_NAMES` → `stripe_id`, `pm_type`, `pm_last_four`, `trial_ends_at`.

```typescript
import {
  Billable,
  BillableEntity,
  BillableRepository,
  BILLABLE_COLUMN_NAMES,
} from '@fazalerabbi/nestjs-cashier';

@Billable()
export class User implements BillableEntity {
  id: string;
  email: string;
  name: string;
  stripeId?: string | null;
  pmType?: string | null;
  pmLastFour?: string | null;
  trialEndsAt?: Date | null;
}

// Implement for TypeORM, Prisma, etc.
export class UserBillableRepository implements BillableRepository<User> {
  async save(entity: User): Promise<User> {
    /* ... */
  }
  async findById(id: string): Promise<User | null> {
    /* ... */
  }
}
```

Register billable services:

```typescript
import { BillableModule, NestjsCashierModule } from '@fazalerabbi/nestjs-cashier';

@Module({
  imports: [
    NestjsCashierModule.forRoot({ secret: process.env.STRIPE_SECRET! }),
    BillableModule.register(),
  ],
})
export class BillingModule {}
```

Inject billable-layer services from Step 5 onward:

```typescript
import { Injectable } from '@nestjs/common';
import {
  BillableService,
  BillableSubscriptionService,
  BillableCheckoutService,
  BillableChargeService,
  BillableInvoiceService,
  BillableTaxService,
} from '@fazalerabbi/nestjs-cashier';

@Injectable()
export class BillingActions {
  constructor(
    private readonly billable: BillableService,
    private readonly subscriptions: BillableSubscriptionService,
    private readonly checkout: BillableCheckoutService,
    private readonly charges: BillableChargeService,
    private readonly invoices: BillableInvoiceService,
    private readonly tax: BillableTaxService,
  ) {}
}
```

### Step 5 — `BillableService` (customer sync and payments)

Use your `UserBillableRepository` and optional `seller` scope.

**Create Stripe customer and save `stripeId`**

```typescript
user = await this.billable.ensureStripeCustomer(user, userRepo, seller);
```

**Push local name/email to Stripe**

```typescript
await this.billable.syncBillableToStripe(user, seller);
```

**Pull default payment method fields from Stripe into the entity**

```typescript
user = await this.billable.refreshBillableFromStripe(user, userRepo, seller);
```

**Helpers**

```typescript
this.billable.hasStripeId(user);
this.billable.stripeId(user); // throws if missing
this.billable.onTrial(user);
```

**Payment methods**

```typescript
const methods = await this.billable.listPaymentMethods(user, { type: 'card' }, seller);

await this.billable.attachPaymentMethod(user, 'pm_xxx', seller);

await this.billable.updateDefaultPaymentMethod(user, userRepo, 'pm_xxx', seller);

await this.billable.deletePaymentMethod('pm_xxx', seller);
```

**Setup Intent (SCA / save card)**

```typescript
const setupIntent = await this.billable.createSetupIntent(
  user,
  { payment_method_types: ['card'] },
  seller,
);
// Return setupIntent.client_secret to the client
```

**Billing portal**

```typescript
const session = await this.billable.createBillingPortalSession(
  user,
  'https://app.example.com/account',
  {},
  seller,
);
// Redirect to session.url
```

**Payment Intents**

```typescript
const intent = await this.billable.createPaymentIntent(
  user,
  { amount: 2000, currency: 'usd', automatic_payment_methods: { enabled: true } },
  seller,
);

const charged = await this.billable.chargeOffSession(
  user,
  { amount: 1500, currency: 'usd' },
  seller,
);
```

### Step 6 — `BillableSubscriptionService` (subscriptions)

Requires `user.stripeId` and a `SubscriptionRepository` in your app.

**Create a subscription (`SubscriptionBuilder`)**

```typescript
const record = await this.subscriptions
  .newSubscription(user, subRepo, 'default', ['price_xxx'], seller)
  .quantity(2)
  .trialDays(14)
  .trialUntil(new Date('2027-01-01'))
  .withCoupon('coupon_xxx')
  .withPromotionCode('promo_xxx')
  .automaticTax(true)
  .withParams({ metadata: { plan: 'pro' } })
  .create();
```

**Read status**

```typescript
const active = await this.subscriptions.subscribed(user, subRepo, 'default');
const record = await this.subscriptions.subscription(user, subRepo, 'default');

this.subscriptions.onTrial(record);
this.subscriptions.onGracePeriod(record);
this.subscriptions.cancelled(record);
```

**Lifecycle**

```typescript
// Cancel at period end (default) or immediately
record = await this.subscriptions.cancel(record, subRepo, true, seller);
record = await this.subscriptions.cancel(record, subRepo, false, seller);

record = await this.subscriptions.resume(record, subRepo, seller);

record = await this.subscriptions.swap(record, subRepo, 'price_new', seller);

record = await this.subscriptions.updateQuantity(record, subRepo, 5, seller);

record = await this.subscriptions.syncFromStripe(record, subRepo, seller);
```

**Usage-based billing**

```typescript
await this.subscriptions.reportUsage(
  {
    event_name: 'api_requests',
    payload: { stripe_customer_id: user.stripeId!, value: '42' },
  },
  seller,
);
```

### Step 7 — Webhooks

Wire handlers after Step 2 config includes `webhookSecret`.

```typescript
import {
  CashierWebhookModule,
  CASHIER_DEFAULT_WEBHOOK_EVENT_PATTERNS,
  StripeWebhookHandler,
} from '@fazalerabbi/nestjs-cashier';
import Stripe from 'stripe';

@Injectable()
export class SubscriptionWebhookHandler implements StripeWebhookHandler {
  readonly eventTypes = CASHIER_DEFAULT_WEBHOOK_EVENT_PATTERNS.subscriptions;

  async handle(event: Stripe.Event): Promise<void> {
    // e.g. await subscriptions.syncFromStripe(localRecord, subRepo, seller);
  }
}

@Module({
  imports: [
    CashierWebhookModule.register({
      path: 'stripe/webhook',
      handlers: [SubscriptionWebhookHandler],
    }),
  ],
})
export class WebhooksModule {}
```

Point Stripe to `POST https://your-api/stripe/webhook`. Replace the default in-memory idempotency store in production.

**Verify events manually (optional)**

```typescript
import { WebhookService } from '@fazalerabbi/nestjs-cashier';

// Injected in a custom controller if needed
const event = this.webhookService.constructEvent(rawBody, signatureHeader);
```

### Step 8 — `BillableCheckoutService` (Checkout Sessions)

```typescript
// Subscription checkout (Stripe-hosted)
const subSession = await this.checkout.createSubscriptionCheckout(
  user,
  {
    priceId: 'price_xxx',
    successUrl: 'https://app.example.com/success',
    cancelUrl: 'https://app.example.com/cancel',
    quantity: 1,
    trialPeriodDays: 7,
    couponId: 'coupon_xxx',
    enableTax: true,
  },
  seller,
);

// One-time payment
const paySession = await this.checkout.createOneTimeCheckout(
  user,
  {
    lineItems: [{ price: 'price_one_time', quantity: 1 }],
    successUrl: 'https://app.example.com/success',
    cancelUrl: 'https://app.example.com/cancel',
    enableTax: true,
    destinationAccountId: 'acct_seller', // optional marketplace split
    applicationFeeAmount: 200,
  },
  seller,
);

// Guest (no billable customer on session params you pass)
const guest = await this.checkout.createGuestCheckout(
  {
    mode: 'payment',
    line_items: [{ price: 'price_xxx', quantity: 1 }],
    success_url: 'https://app.example.com/ok',
    cancel_url: 'https://app.example.com/back',
  },
  seller,
);
// Redirect user to subSession.url / paySession.url / guest.url
```

### Step 9 — `BillableChargeService` (legacy charges and refunds)

```typescript
const charge = await this.charges.createCharge(
  user,
  { amount: 2000, currency: 'usd', source: 'tok_visa' },
  seller,
);

const refund = await this.charges.createRefund({ charge: charge.id }, seller);
```

### Step 10 — `BillableInvoiceService`

```typescript
const list = await this.invoices.listForBillable(user, { limit: 10 }, seller);

const upcoming = await this.invoices.upcomingForBillable(user, {}, seller);

const preview = await this.invoices.previewSubscriptionChange(
  {
    customer: user.stripeId!,
    subscription: record.stripeId,
    subscription_details: { items: [{ price: 'price_new' }] },
  },
  seller,
);

const { hostedInvoiceUrl, invoicePdf } = this.invoices.getInvoiceUrls(list.data[0]);

const paid = await this.invoices.payInvoice('in_xxx', {}, seller);
```

### Step 11 — `BillableTaxService`

```typescript
const taxId = await this.tax.addTaxId(user, 'eu_vat', 'DE123456789', seller);

const taxIds = await this.tax.listTaxIds(user, seller);

await this.tax.removeTaxId(user, taxId.id, seller);
```

### Step 12 — Destination charges (platform-owned customer)

When the **platform** holds the Customer and you split funds to a seller:

```typescript
import {
  buildPaymentIntentDestinationCharge,
  buildSubscriptionDestinationCharge,
  buildCheckoutSessionDestinationCharge,
  mergeConnectChargeParams,
} from '@fazalerabbi/nestjs-cashier';

const piConnect = buildPaymentIntentDestinationCharge({
  destinationAccountId: 'acct_seller',
  applicationFeeAmount: 200,
});

await this.stripe.paymentIntent.create(
  mergeConnectChargeParams({ amount: 5000, currency: 'usd' }, piConnect),
);

const subConnect = buildSubscriptionDestinationCharge({
  destinationAccountId: 'acct_seller',
  applicationFeePercent: 10,
});
// Spread subConnect into subscription or checkout subscription_data as needed
```

### Step 13 — Low-level `StripeService` (SDK-shaped APIs)

Use when billable helpers do not expose a parameter you need. Seller-scoped resources accept `seller` as the last argument.

```typescript
// Customers, catalog
await this.stripe.customer.create({ email: 'a@b.com' }, seller);
await this.stripe.product.create({ name: 'Pro' }, seller);
await this.stripe.price.create({ product: 'prod_xxx', unit_amount: 1000, currency: 'usd' }, seller);

// Subscriptions
await this.stripe.subscription.create(
  { customer: 'cus_xxx', items: [{ price: 'price_xxx' }] },
  seller,
);
await this.stripe.subscription.update('sub_xxx', { cancel_at_period_end: true }, seller);
await this.stripe.subscriptionItem.update('si_xxx', { quantity: 3 }, seller);

// Setup intents
await this.stripe.setupIntent.verifyMicrodeposits('seti_xxx', { amounts: [32, 45] }, seller);

// Checkout, charges, invoices, promos
await this.stripe.checkoutSession.create({ mode: 'payment', /* ... */ }, seller);
await this.stripe.charge.create({ amount: 1000, currency: 'usd', customer: 'cus_xxx' }, seller);
await this.stripe.refund.create({ charge: 'ch_xxx' }, seller);
await this.stripe.invoice.list({ customer: 'cus_xxx' }, seller);
await this.stripe.coupon.create({ percent_off: 10, duration: 'once' }, seller);
await this.stripe.promotionCode.create({ coupon: 'coupon_xxx' }, seller);
await this.stripe.taxId.create('cus_xxx', { type: 'eu_vat', value: 'DE123' }, seller);
await this.stripe.meterEvent.create({ event_name: 'x', payload: { /* ... */ } }, seller);
```

---

## Architecture (Connect)

```mermaid
flowchart LR
  subgraph app [Your Nest app]
    Repo[BillableRepository / SubscriptionRepository]
    Handlers[StripeWebhookHandler classes]
  end
  subgraph pkg [@fazalerabbi/nestjs-cashier]
    Root[NestjsCashierModule]
    Bill[BillableModule]
    WH[CashierWebhookModule]
    Svc[StripeService]
  end
  subgraph stripe [Stripe]
    Plat[Platform]
    Acct["Connected account acct_*"]
  end
  app --> pkg
  Root --> Svc
  Bill --> Svc
  Svc -->|"stripeAccount"| Acct
  Svc -->|"account / accountLink"| Plat
  Handlers --> WH
```

| Charge model | Use when |
|--------------|----------|
| **Direct charges** (default) | Seller owns customers/subscriptions on their connected account |
| **Destination charges** | Platform owns the customer; split with `transfer_data` / application fees |
| **Separate charges & transfers** | Custom settlement; use `StripeService` + your transfer logic |

---

## Service map

| Inject | Role |
|--------|------|
| `StripeService` | All Stripe resource services (`customer`, `subscription`, `checkoutSession`, …) |
| `BillableService` | Customer sync, payment methods, portal, setup/off-session intents |
| `BillableSubscriptionService` | Subscriptions, builder, usage events |
| `BillableCheckoutService` | Hosted Checkout sessions |
| `BillableChargeService` | Charges and refunds |
| `BillableInvoiceService` | Invoice list, upcoming, pay, URLs |
| `BillableTaxService` | Customer tax IDs |

Registered together via `BillableModule.register()`.

---

## Tests (developing this package)

```bash
npm test
npm run test:integration
npm run test:all
```

Optional: `STRIPE_MOCK_BASE_URL=http://localhost:12111 npm run test:integration`

## Contributing

See [ROADMAP.md](./ROADMAP.md). Issues and pull requests welcome.

## License

ISC