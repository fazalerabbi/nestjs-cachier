import Stripe from 'stripe';

export interface NestjsCashierModuleOptions {
    secret: string;
    key?: string;
    webhookSecret?: string;
    /** Pinned Stripe API version; defaults to the SDK's `LatestApiVersion`. */
    apiVersion?: Stripe.LatestApiVersion;
    /** Default connected account for direct charges on connect-scoped resources. */
    connectAccountId?: string;
    /** Applied to price creation when `currency` is omitted. */
    defaultCurrency?: string;
}

export interface NestjsCashierModuleAsyncOptions {
    useExisting?: any;
    useClass?: any;
    useFactory?: (...args: any[]) => Promise<NestjsCashierModuleOptions> | NestjsCashierModuleOptions;
    inject?: any[];
    imports?: any[];
}

export interface NestjsCashierOptionsFactory {
    createNestCashierOptions():
        | Promise<NestjsCashierModuleOptions>
        | NestjsCashierModuleOptions;
}
