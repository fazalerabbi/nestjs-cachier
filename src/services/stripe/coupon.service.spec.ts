import { BadRequestException } from '@nestjs/common';
import { stripeSdkMock } from '../../testing/stripe-sdk.mock';
import { Test, TestingModule } from '@nestjs/testing';
import Stripe from 'stripe';
import { StripeService } from '../stripe.service';
import { TestModuleMetaData } from './constants';

describe('CouponService', () => {
    let service: StripeService;
    let stripeMock: jest.Mocked<Stripe>;

    beforeEach(async () => {
        jest.clearAllMocks();
        const module: TestingModule = await Test.createTestingModule(TestModuleMetaData).compile();
        service = module.get(StripeService);
        stripeMock = stripeSdkMock as unknown as jest.Mocked<Stripe>;
    });

    it('creates, retrieves, and deletes coupons', async () => {
        // @ts-expect-error jest mock
        stripeMock.coupons.create.mockResolvedValue({ id: 'coup_1' });
        // @ts-expect-error jest mock
        stripeMock.coupons.retrieve.mockResolvedValue({ id: 'coup_1' });
        // @ts-expect-error jest mock
        stripeMock.coupons.del.mockResolvedValue({ id: 'coup_1', deleted: true });

        await service.coupon.create({ percent_off: 10, duration: 'once' });
        await service.coupon.retrieve('coup_1');
        await service.coupon.del('coup_1');

        expect(stripeMock.coupons.create).toHaveBeenCalled();
        expect(stripeMock.coupons.retrieve).toHaveBeenCalledWith('coup_1');
        expect(stripeMock.coupons.del).toHaveBeenCalledWith('coup_1');
    });

    it('requires coupon id', async () => {
        await expect(service.coupon.retrieve('')).rejects.toThrow(BadRequestException);
        await expect(service.coupon.del('')).rejects.toThrow(BadRequestException);
    });
});