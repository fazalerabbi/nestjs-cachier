import { BadRequestException } from '@nestjs/common';
import { stripeSdkMock } from '../../testing/stripe-sdk.mock';
import { Test, TestingModule } from '@nestjs/testing';
import Stripe from 'stripe';
import { StripeService } from '../stripe.service';
import { TestModuleMetaData } from './constants';

describe('RefundService', () => {
    let service: StripeService;
    let stripeMock: jest.Mocked<Stripe>;

    beforeEach(async () => {
        jest.clearAllMocks();
        const module: TestingModule = await Test.createTestingModule(TestModuleMetaData).compile();
        service = module.get(StripeService);
        stripeMock = stripeSdkMock as unknown as jest.Mocked<Stripe>;
    });

    it('creates and retrieves refunds', async () => {
        // @ts-expect-error jest mock
        stripeMock.refunds.create.mockResolvedValue({ id: 're_1' });
        // @ts-expect-error jest mock
        stripeMock.refunds.retrieve.mockResolvedValue({ id: 're_1' });

        await service.refund.create({ charge: 'ch_1' });
        await service.refund.retrieve('re_1');

        expect(stripeMock.refunds.create).toHaveBeenCalledWith({ charge: 'ch_1' });
        expect(stripeMock.refunds.retrieve).toHaveBeenCalledWith('re_1');
    });

    it('requires refund id', async () => {
        await expect(service.refund.retrieve('')).rejects.toThrow(BadRequestException);
    });
});