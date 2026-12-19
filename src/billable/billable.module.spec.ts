import { Test } from '@nestjs/testing';
import { NestjsCashierModule } from '../nestjs-cashier.module';
import { BillableModule } from './billable.module';
import { BillableService } from './services/billable.service';

describe('BillableModule', () => {
    it('registers BillableService when Cashier module is configured', async () => {
        const moduleRef = await Test.createTestingModule({
            imports: [
                NestjsCashierModule.forRoot({ secret: 'sk_test' }),
                BillableModule.register(),
            ],
        }).compile();

        expect(moduleRef.get(BillableService)).toBeInstanceOf(BillableService);
    });
});