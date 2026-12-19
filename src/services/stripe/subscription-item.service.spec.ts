import { BadRequestException } from '@nestjs/common';
import { stripeSdkMock } from '../../testing/stripe-sdk.mock';
import { Test, TestingModule } from '@nestjs/testing';
import Stripe from 'stripe';
import { StripeService } from '../stripe.service';
import { TestModuleMetaData } from './constants';

describe('SubscriptionItemService', () => {
    let service: StripeService;
    let stripeMock: jest.Mocked<Stripe>;

    beforeEach(async () => {
        jest.clearAllMocks();
        const module: TestingModule = await Test.createTestingModule(TestModuleMetaData).compile();
        service = module.get(StripeService);
        stripeMock = stripeSdkMock as unknown as jest.Mocked<Stripe>;
    });

    it('updates subscription item quantity', async () => {
        // @ts-expect-error jest mock
        stripeMock.subscriptionItems.update.mockResolvedValue({ id: 'si_1' });
        await service.subscriptionItem.update('si_1', { quantity: 3 });
        expect(stripeMock.subscriptionItems.update).toHaveBeenCalledWith('si_1', { quantity: 3 });
    });

    it('requires subscription item id', async () => {
        await expect(service.subscriptionItem.update('', { quantity: 1 })).rejects.toThrow(BadRequestException);
    });
});