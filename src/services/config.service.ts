import { Injectable } from '@nestjs/common';
import Stripe from 'stripe';
import { NestjsCashierModuleOptions } from '../interfaces/config-options.interface';

@Injectable()
export class ConfigService {
    constructor(private options: NestjsCashierModuleOptions) {}

    get key(): string | undefined {
        return this.options.key;
    }

    get secret(): string {
        return this.options.secret;
    }

    get webhookSecret(): string | undefined {
        return this.options.webhookSecret;
    }

    get apiVersion(): Stripe.LatestApiVersion {
        return this.options.apiVersion ?? '2024-06-20';
    }

    get connectAccountId(): string | undefined {
        return this.options.connectAccountId;
    }

    get defaultCurrency(): string | undefined {
        return this.options.defaultCurrency;
    }
}