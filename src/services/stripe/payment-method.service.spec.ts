import { Test, TestingModule } from '@nestjs/testing';
import { stripeSdkMock } from '../../testing/stripe-sdk.mock';
import { BadRequestException } from '@nestjs/common';
import Stripe from 'stripe';
import { StripeService } from '../stripe.service';
import { TestModuleMetaData } from './constants';

describe('PaymentMethod', () => {
    let service: StripeService;
    let stripeMock: jest.Mocked<Stripe>;

    beforeEach(async () => {
        jest.clearAllMocks();
        const module: TestingModule = await Test.createTestingModule(TestModuleMetaData).compile();
        service = module.get(StripeService);
        stripeMock = stripeSdkMock as unknown as jest.Mocked<Stripe>;
    });

    it('attaches a payment method to a customer', async () => {
        // @ts-ignore
        stripeMock.paymentMethods.attach.mockResolvedValue({ id: 'pm_1' });
        await service.paymentMethod.attach('pm_1', { customer: 'cus_1' });
        expect(stripeMock.paymentMethods.attach).toHaveBeenCalledWith('pm_1', { customer: 'cus_1' });
    });

    it('lists payment methods for a customer', async () => {
        // @ts-ignore
        stripeMock.paymentMethods.list.mockResolvedValue({ data: [] });
        await service.paymentMethod.list({ customer: 'cus_1', type: 'card' });
        expect(stripeMock.paymentMethods.list).toHaveBeenCalledWith({ customer: 'cus_1', type: 'card' });
    });

    it('requires customer on list', async () => {
        await expect(service.paymentMethod.list({ type: 'card' } as Stripe.PaymentMethodListParams)).rejects.toThrow(
            BadRequestException,
        );
    });

    it('detaches, retrieves, and updates payment methods', async () => {
        // @ts-expect-error jest mock
        stripeMock.paymentMethods.detach.mockResolvedValue({ id: 'pm_1' });
        // @ts-expect-error jest mock
        stripeMock.paymentMethods.retrieve.mockResolvedValue({ id: 'pm_1' });
        // @ts-expect-error jest mock
        stripeMock.paymentMethods.update.mockResolvedValue({ id: 'pm_1' });

        await service.paymentMethod.detach('pm_1');
        await service.paymentMethod.retrieve('pm_1');
        await service.paymentMethod.update('pm_1', { metadata: { k: 'v' } });

        expect(stripeMock.paymentMethods.detach).toHaveBeenCalledWith('pm_1');
        expect(stripeMock.paymentMethods.retrieve).toHaveBeenCalledWith('pm_1');
        expect(stripeMock.paymentMethods.update).toHaveBeenCalled();
    });

    it('validates payment method ids and attach customer', async () => {
        await expect(service.paymentMethod.attach('', { customer: 'cus_1' })).rejects.toThrow(BadRequestException);
        await expect(service.paymentMethod.attach('pm_1', {} as Stripe.PaymentMethodAttachParams)).rejects.toThrow(
            BadRequestException,
        );
        await expect(service.paymentMethod.detach('')).rejects.toThrow(BadRequestException);
        await expect(service.paymentMethod.retrieve('')).rejects.toThrow(BadRequestException);
        await expect(service.paymentMethod.update('', {})).rejects.toThrow(BadRequestException);
    });
});