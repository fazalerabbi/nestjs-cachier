import { BadRequestException, Injectable, Inject } from '@nestjs/common';
import Stripe from 'stripe';
import { ConfigService } from '../../services/config.service';
import { STRIPE_CLIENT } from '../../tokens/stripe-client.token';
import { isStripeError } from '../../utils/stripe-error.util';

@Injectable()
export class WebhookService {
    constructor(
        private readonly configService: ConfigService,
        @Inject(STRIPE_CLIENT) private readonly stripe: Stripe,
    ) {}

    constructEvent(payload: Buffer | string, signature: string | undefined): Stripe.Event {
        if (!signature) {
            throw new BadRequestException('Missing Stripe-Signature header');
        }

        const secret = this.configService.webhookSecret;
        if (!secret) {
            throw new BadRequestException('webhookSecret is not configured on NestjsCashierModule');
        }

        const rawPayload = typeof payload === 'string' ? payload : payload.toString('utf8');

        try {
            return this.stripe.webhooks.constructEvent(rawPayload, signature, secret);
        } catch (error) {
            if (isStripeError(error) && error.type === 'StripeSignatureVerificationError') {
                throw new BadRequestException(error.message);
            }
            throw error;
        }
    }
}