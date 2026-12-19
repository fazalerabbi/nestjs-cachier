import { Provider } from '@nestjs/common';
import Stripe from 'stripe';
import { ConfigService } from '../services/config.service';
import { STRIPE_CLIENT } from '../tokens/stripe-client.token';

export const stripeClientProvider: Provider = {
    provide: STRIPE_CLIENT,
    useFactory: (config: ConfigService): Stripe => {
        return new Stripe(config.secret, {
            apiVersion: config.apiVersion,
            typescript: true,
            appInfo: {
                name: 'nestjs-cashier',
                version: '0.1.0',
            },
        });
    },
    inject: [ConfigService],
};