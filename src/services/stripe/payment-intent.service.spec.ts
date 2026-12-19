import { Test, TestingModule } from '@nestjs/testing';
import { stripeSdkMock } from '../../testing/stripe-sdk.mock';
import Stripe from 'stripe';
import { StripeService } from '../stripe.service';
import { TestModuleMetaData } from './constants';

describe('PaymentIntent', () => {
    let service: StripeService;
    let stripeMock: jest.Mocked<Stripe>;

    beforeEach(async () => {
        jest.clearAllMocks();
        const module: TestingModule = await Test.createTestingModule(TestModuleMetaData).compile();
        service = module.get(StripeService);
        stripeMock = stripeSdkMock as unknown as jest.Mocked<Stripe>;
    });

    it('creates a payment intent', async () => {
        // @ts-ignore
        stripeMock.paymentIntents.create.mockResolvedValue({ id: 'pi_1' });
        await service.paymentIntent.create({ amount: 1000, currency: 'usd' });
        expect(stripeMock.paymentIntents.create).toHaveBeenCalledWith({ amount: 1000, currency: 'usd' });
    });

    it('confirms a payment intent', async () => {
        // @ts-ignore
        stripeMock.paymentIntents.confirm.mockResolvedValue({ id: 'pi_1' });
        await service.paymentIntent.confirm('pi_1', {});
        expect(stripeMock.paymentIntents.confirm).toHaveBeenCalledWith('pi_1', {});
    });

    it('updates, retrieves, cancels, and captures payment intents', async () => {
        // @ts-expect-error jest mock
        stripeMock.paymentIntents.update.mockResolvedValue({ id: 'pi_1' });
        // @ts-expect-error jest mock
        stripeMock.paymentIntents.retrieve.mockResolvedValue({ id: 'pi_1' });
        // @ts-expect-error jest mock
        stripeMock.paymentIntents.cancel.mockResolvedValue({ id: 'pi_1' });
        // @ts-expect-error jest mock
        stripeMock.paymentIntents.capture.mockResolvedValue({ id: 'pi_1' });

        await service.paymentIntent.update('pi_1', { metadata: { a: '1' } });
        await service.paymentIntent.retrieve('pi_1');
        await service.paymentIntent.cancel('pi_1');
        await service.paymentIntent.capture('pi_1');

        expect(stripeMock.paymentIntents.update).toHaveBeenCalled();
        expect(stripeMock.paymentIntents.retrieve).toHaveBeenCalledWith('pi_1', {});
        expect(stripeMock.paymentIntents.cancel).toHaveBeenCalled();
        expect(stripeMock.paymentIntents.capture).toHaveBeenCalled();
    });

    it('requires payment intent id for mutating operations', async () => {
        const { BadRequestException } = await import('@nestjs/common');
        await expect(service.paymentIntent.update('', {})).rejects.toThrow(BadRequestException);
        await expect(service.paymentIntent.retrieve('')).rejects.toThrow(BadRequestException);
        await expect(service.paymentIntent.confirm('')).rejects.toThrow(BadRequestException);
        await expect(service.paymentIntent.cancel('')).rejects.toThrow(BadRequestException);
        await expect(service.paymentIntent.capture('')).rejects.toThrow(BadRequestException);
    });
});