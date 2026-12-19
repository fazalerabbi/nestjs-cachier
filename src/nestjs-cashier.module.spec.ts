import { Injectable, Module } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { NestjsCashierModule } from './nestjs-cashier.module';
import { NestjsCashierOptionsFactory } from './interfaces/config-options.interface';
import { ConfigService } from './services/config.service';
import { StripeService } from './services/stripe.service';
import { STRIPE_CLIENT } from './tokens/stripe-client.token';

@Injectable()
class TestCashierOptionsFactory implements NestjsCashierOptionsFactory {
    createNestCashierOptions() {
        return { secret: 'sk_test_factory' };
    }
}

describe('NestjsCashierModule', () => {
    it('forRoot registers global StripeService', async () => {
        const moduleRef = await Test.createTestingModule({
            imports: [NestjsCashierModule.forRoot({ secret: 'sk_test' })],
        }).compile();

        expect(moduleRef.get(StripeService)).toBeInstanceOf(StripeService);
        expect(moduleRef.get(ConfigService).secret).toBe('sk_test');
        expect(moduleRef.get(STRIPE_CLIENT)).toBeDefined();
    });

    it('forRootAsync supports useFactory', async () => {
        const moduleRef = await Test.createTestingModule({
            imports: [
                NestjsCashierModule.forRootAsync({
                    useFactory: async () => ({ secret: 'sk_async' }),
                }),
            ],
        }).compile();

        expect(moduleRef.get(ConfigService).secret).toBe('sk_async');
    });

    it('forRootAsync supports useClass options factory', async () => {
        const moduleRef = await Test.createTestingModule({
            imports: [
                NestjsCashierModule.forRootAsync({
                    useClass: TestCashierOptionsFactory,
                }),
            ],
        }).compile();

        expect(moduleRef.get(ConfigService).secret).toBe('sk_test_factory');
    });

    it('forRootAsync supports useExisting options factory', async () => {
        @Module({
            providers: [TestCashierOptionsFactory],
            exports: [TestCashierOptionsFactory],
        })
        class CashierConfigModule {}

        const moduleRef = await Test.createTestingModule({
            imports: [
                CashierConfigModule,
                NestjsCashierModule.forRootAsync({
                    imports: [CashierConfigModule],
                    useExisting: TestCashierOptionsFactory,
                }),
            ],
        }).compile();

        expect(moduleRef.get(ConfigService).secret).toBe('sk_test_factory');
    });
});