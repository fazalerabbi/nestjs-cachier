import { BadRequestException } from '@nestjs/common';
import { stripeSdkMock } from '../../testing/stripe-sdk.mock';
import { Test, TestingModule } from '@nestjs/testing';
import Stripe from 'stripe';
import { StripeService } from '../stripe.service';
import { TestModuleMetaData } from './constants';

describe('CheckoutSessionService', () => {
    let service: StripeService;
    let stripeMock: jest.Mocked<Stripe>;

    beforeEach(async () => {
        jest.clearAllMocks();
        const module: TestingModule = await Test.createTestingModule(TestModuleMetaData).compile();
        service = module.get(StripeService);
        stripeMock = stripeSdkMock as unknown as jest.Mocked<Stripe>;
    });

    it('creates a session', async () => {
        // @ts-expect-error jest mock
        stripeMock.checkout.sessions.create.mockResolvedValue({ id: 'cs_1' });
        await service.checkoutSession.create({ mode: 'payment', line_items: [], success_url: 's', cancel_url: 'c' });
        expect(stripeMock.checkout.sessions.create).toHaveBeenCalled();
    });

    it('requires mode on create', async () => {
        await expect(
            service.checkoutSession.create({} as Stripe.Checkout.SessionCreateParams),
        ).rejects.toThrow(BadRequestException);
    });

    it('retrieves a session', async () => {
        // @ts-expect-error jest mock
        stripeMock.checkout.sessions.retrieve.mockResolvedValue({ id: 'cs_1' });
        await service.checkoutSession.retrieve('cs_1', { expand: ['line_items'] });
        expect(stripeMock.checkout.sessions.retrieve).toHaveBeenCalledWith('cs_1', { expand: ['line_items'] });
    });

    it('expires a session', async () => {
        // @ts-expect-error jest mock
        stripeMock.checkout.sessions.expire.mockResolvedValue({ id: 'cs_1' });
        await service.checkoutSession.expire('cs_1');
        expect(stripeMock.checkout.sessions.expire).toHaveBeenCalledWith('cs_1');
    });

    it('validates session id', async () => {
        await expect(service.checkoutSession.retrieve('')).rejects.toThrow(BadRequestException);
        await expect(service.checkoutSession.expire('')).rejects.toThrow(BadRequestException);
    });
});