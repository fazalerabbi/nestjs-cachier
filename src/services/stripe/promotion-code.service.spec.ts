import { BadRequestException } from '@nestjs/common';
import { stripeSdkMock } from '../../testing/stripe-sdk.mock';
import { Test, TestingModule } from '@nestjs/testing';
import Stripe from 'stripe';
import { StripeService } from '../stripe.service';
import { TestModuleMetaData } from './constants';

describe('PromotionCodeService', () => {
    let service: StripeService;
    let stripeMock: jest.Mocked<Stripe>;

    beforeEach(async () => {
        jest.clearAllMocks();
        const module: TestingModule = await Test.createTestingModule(TestModuleMetaData).compile();
        service = module.get(StripeService);
        stripeMock = stripeSdkMock as unknown as jest.Mocked<Stripe>;
    });

    it('creates, retrieves, and lists promotion codes', async () => {
        // @ts-expect-error jest mock
        stripeMock.promotionCodes.create.mockResolvedValue({ id: 'promo_1' });
        // @ts-expect-error jest mock
        stripeMock.promotionCodes.retrieve.mockResolvedValue({ id: 'promo_1' });
        // @ts-expect-error jest mock
        stripeMock.promotionCodes.list.mockResolvedValue({ data: [] });

        await service.promotionCode.create({ coupon: 'coup_1' });
        await service.promotionCode.retrieve('promo_1');
        await service.promotionCode.list({ active: true });

        expect(stripeMock.promotionCodes.create).toHaveBeenCalled();
        expect(stripeMock.promotionCodes.retrieve).toHaveBeenCalledWith('promo_1');
        expect(stripeMock.promotionCodes.list).toHaveBeenCalledWith({ active: true });
    });

    it('requires promotion code id', async () => {
        await expect(service.promotionCode.retrieve('')).rejects.toThrow(BadRequestException);
    });
});