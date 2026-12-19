import { Test } from '@nestjs/testing';
import { NestjsCashierModule } from '../nestjs-cashier.module';
import { BillableSubscriptionService } from './services/billable-subscription.service';
import { SubscriptionModule } from './subscription.module';

describe('SubscriptionModule', () => {
    it('exports BillableSubscriptionService when Cashier is configured', async () => {
        const moduleRef = await Test.createTestingModule({
            imports: [NestjsCashierModule.forRoot({ secret: 'sk_test' }), SubscriptionModule.register()],
        }).compile();

        expect(moduleRef.get(BillableSubscriptionService)).toBeInstanceOf(BillableSubscriptionService);
    });
});