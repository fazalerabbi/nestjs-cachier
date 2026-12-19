# Changelog

All notable changes to `@fazalerabbi/nestjs-cashier` are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2026-12-19

### Added

- `NestjsCashierModule.forRoot` and `forRootAsync` with shared `STRIPE_CLIENT` and configuration for `secret`, `webhookSecret`, `apiVersion`, `connectAccountId`, and `defaultCurrency`.
- `StripeService` facade: customers, products, prices, subscriptions (and items), setup intents, payment methods, payment intents, billing portal, checkout sessions, charges, refunds, invoices, coupons, promotion codes, tax IDs, meter events, and Connect `account` / `accountLink` APIs.
- Stripe Connect support via `CashierRequestOptions` / `stripeAccount` (direct charges) and destination-charge parameter helpers under `connect/`.
- `CashierWebhookModule` with webhook signature verification, `StripeWebhookHandler` dispatch, and a pluggable `WebhookIdempotencyStore` (in-memory default).
- Billable APIs: `BillableModule`, `BillableEntity`, `@Billable()`, `BillableRepository`, `BillableService`, plus checkout, charge, invoice, and tax services; subscription APIs via `BillableSubscriptionService`, `SubscriptionBuilder`, and `SubscriptionRepository`.
- In-memory repository implementations for tests; exported webhook event pattern constants.
- Unit test suite (212 tests) with 100% coverage threshold; optional nock-based integration tests.

### Changed

- First public release at semver `0.1.0` (package and Stripe `appInfo` version aligned).

### Packaging

- `peerDependencies` for `@nestjs/common`, `@nestjs/core`, `reflect-metadata`, `rxjs`, and `stripe`.
- Publish tarball limited to `dist`, `README.md`, and `CHANGELOG.md`; `.npmignore` and `tsconfig` excludes keep specs and integration sources out of `dist`.
- `prebuild` cleans `dist`; `prepublishOnly` runs `build` and unit tests.

### Documentation

- README: Connect architecture diagram, peer install instructions, webhook `rawBody` setup, and end-to-end billable + subscription example.

### Notes

- Persistence is **application-owned**: implement `BillableRepository` and `SubscriptionRepository` in your app (no ORM migrations in this package).
- Webhooks require `NestFactory.create(..., { rawBody: true })`.
- Default Connect integration path is **direct charges** on the connected account; use destination-charge helpers when the platform owns the customer.

[0.1.0]: #010---2026-12-19