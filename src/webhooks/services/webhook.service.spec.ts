import { BadRequestException } from '@nestjs/common';
import Stripe from 'stripe';
import { ConfigService } from '../../services/config.service';
import { WebhookService } from './webhook.service';

describe('WebhookService', () => {
    const secret = 'whsec_test_secret';
    const stripe = new Stripe('sk_test_webhook');
    let service: WebhookService;

    beforeEach(() => {
        service = new WebhookService(
            new ConfigService({ secret: 'sk_test', webhookSecret: secret }),
            stripe,
        );
    });

    it('constructs a verified event from payload and signature', () => {
        const payload = JSON.stringify({
            id: 'evt_test',
            object: 'event',
            type: 'customer.subscription.updated',
            data: { object: { id: 'sub_123', object: 'subscription' } },
        });
        const signature = stripe.webhooks.generateTestHeaderString({ payload, secret });

        const event = service.constructEvent(Buffer.from(payload), signature);

        expect(event.id).toBe('evt_test');
        expect(event.type).toBe('customer.subscription.updated');
    });

    it('rejects missing signature', () => {
        expect(() => service.constructEvent('{}', undefined)).toThrow(BadRequestException);
    });

    it('rejects when webhookSecret is not configured', () => {
        const noSecret = new WebhookService(new ConfigService({ secret: 'sk' }), stripe);
        expect(() => noSecret.constructEvent('{}', 'sig')).toThrow(/webhookSecret/);
    });

    it('accepts string payloads', () => {
        const payload = JSON.stringify({ id: 'evt_str', object: 'event', type: 'ping', data: { object: {} } });
        const signature = stripe.webhooks.generateTestHeaderString({ payload, secret });
        const event = service.constructEvent(payload, signature);
        expect(event.id).toBe('evt_str');
    });

    it('maps signature verification errors to BadRequestException', () => {
        expect(() => service.constructEvent('not-json', 'bad_sig')).toThrow(BadRequestException);
    });
});