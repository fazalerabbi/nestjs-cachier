import { DynamicModule, Module } from '@nestjs/common';
import { BillableSubscriptionService } from './services/billable-subscription.service';

@Module({})
export class SubscriptionModule {
    static register(): DynamicModule {
        return {
            module: SubscriptionModule,
            providers: [BillableSubscriptionService],
            exports: [BillableSubscriptionService],
        };
    }
}