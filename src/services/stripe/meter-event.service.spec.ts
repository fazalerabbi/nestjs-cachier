import { BadRequestException } from '@nestjs/common';
import { stripeSdkMock } from '../../testing/stripe-sdk.mock';
import { Test, TestingModule } from '@nestjs/testing';
import Stripe from 'stripe';
import { StripeService } from '../stripe.service';
import { TestModuleMetaData } from './constants';

describe('MeterEventService', () => {
    let service: StripeService;
    let stripeMock: jest.Mocked<Stripe>;

    beforeEach(async () => {
        jest.clearAllMocks();
        const module: TestingModule = await Test.createTestingModule(TestModuleMetaData).compile();
        service = module.get(StripeService);
        stripeMock = stripeSdkMock as unknown as jest.Mocked<Stripe>;
    });

    it('creates a meter event', async () => {
        // @ts-expect-error jest mock
        stripeMock.billing.meterEvents.create.mockResolvedValue({ identifier: 'evt_1' });
        await service.meterEvent.create({
            event_name: 'api_requests',
            payload: { stripe_customer_id: 'cus_1', value: '25' },
        });
        expect(stripeMock.billing.meterEvents.create).toHaveBeenCalled();
    });

    it('requires event_name', async () => {
        await expect(
            service.meterEvent.create({} as Stripe.Billing.MeterEventCreateParams),
        ).rejects.toThrow(BadRequestException);
    });
});