import { Test, TestingModule } from '@nestjs/testing';
import { stripeSdkMock } from '../../testing/stripe-sdk.mock';
import { BadRequestException } from '@nestjs/common';
import Stripe from 'stripe';
import { StripeService } from '../stripe.service';
import { TestModuleMetaData } from './constants';

describe('BillingPortal', () => {
    let service: StripeService;
    let stripeMock: jest.Mocked<Stripe>;

    beforeEach(async () => {
        jest.clearAllMocks();
        const module: TestingModule = await Test.createTestingModule(TestModuleMetaData).compile();
        service = module.get(StripeService);
        stripeMock = stripeSdkMock as unknown as jest.Mocked<Stripe>;
    });

    it('creates a billing portal session', async () => {
        // @ts-ignore
        stripeMock.billingPortal.sessions.create.mockResolvedValue({ url: 'https://billing.stripe.com' });
        await service.billingPortal.createSession({
            customer: 'cus_1',
            return_url: 'https://app.example.com/billing',
        });
        expect(stripeMock.billingPortal.sessions.create).toHaveBeenCalledWith({
            customer: 'cus_1',
            return_url: 'https://app.example.com/billing',
        });
    });

    it('requires customer and return_url', async () => {
        await expect(service.billingPortal.createSession({} as Stripe.BillingPortal.SessionCreateParams)).rejects.toThrow(
            BadRequestException,
        );
        await expect(
            service.billingPortal.createSession({ customer: 'cus_1' } as Stripe.BillingPortal.SessionCreateParams),
        ).rejects.toThrow(BadRequestException);
    });
});