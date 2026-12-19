import { DynamicModule, Module } from '@nestjs/common';
import { BillableCheckoutService } from '../checkout/services/billable-checkout.service';
import { BillableChargeService } from '../checkout/services/billable-charge.service';
import { BillableInvoiceService } from '../invoices/services/billable-invoice.service';
import { BillableSubscriptionService } from '../subscription/services/billable-subscription.service';
import { BillableTaxService } from '../tax/services/billable-tax.service';
import { BillableService } from './services/billable.service';

const billableFeatureProviders = [
    BillableService,
    BillableSubscriptionService,
    BillableCheckoutService,
    BillableChargeService,
    BillableInvoiceService,
    BillableTaxService,
];

@Module({})
export class BillableModule {
    static register(): DynamicModule {
        return {
            module: BillableModule,
            providers: billableFeatureProviders,
            exports: billableFeatureProviders,
        };
    }
}