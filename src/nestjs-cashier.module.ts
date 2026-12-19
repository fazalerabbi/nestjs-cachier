import { DynamicModule, Module, Provider } from '@nestjs/common';
import { StripeService } from './services/stripe.service';
import {
    NestjsCashierModuleAsyncOptions,
    NestjsCashierModuleOptions,
    NestjsCashierOptionsFactory,
} from './interfaces';
import { cashierCoreProviders } from './providers/cashier.providers';
import { STRIPE_CLIENT } from './tokens/stripe-client.token';
import { ConfigService } from './services/config.service';

@Module({})
export class NestjsCashierModule {
    static forRoot(options: NestjsCashierModuleOptions): DynamicModule {
        return {
            module: NestjsCashierModule,
            global: true,
            providers: [
                {
                    provide: 'NESTJS_CASHIER_OPTIONS',
                    useValue: options,
                },
                ...cashierCoreProviders,
            ],
            exports: [StripeService, ConfigService, STRIPE_CLIENT],
        };
    }

    static forRootAsync(options: NestjsCashierModuleAsyncOptions): DynamicModule {
        const asyncProviders = this.createAsyncProviders(options);

        return {
            module: NestjsCashierModule,
            global: true,
            imports: options.imports || [],
            providers: [...asyncProviders, ...cashierCoreProviders],
            exports: [StripeService, ConfigService, STRIPE_CLIENT],
        };
    }

    private static createAsyncProviders(options: NestjsCashierModuleAsyncOptions): Provider[] {
        if (options.useFactory) {
            return [
                {
                    provide: 'NESTJS_CASHIER_OPTIONS',
                    useFactory: options.useFactory,
                    inject: options.inject || [],
                },
            ];
        }

        if (options.useExisting) {
            return [
                {
                    provide: 'NESTJS_CASHIER_OPTIONS',
                    useFactory: async (optionsFactory: NestjsCashierOptionsFactory) =>
                        await optionsFactory.createNestCashierOptions(),
                    inject: [options.useExisting],
                },
            ];
        }

        return [
            {
                provide: 'NESTJS_CASHIER_OPTIONS',
                useFactory: async (optionsFactory: NestjsCashierOptionsFactory) =>
                    await optionsFactory.createNestCashierOptions(),
                inject: [options.useClass],
            },
            {
                provide: options.useClass,
                useClass: options.useClass,
            },
        ];
    }
}