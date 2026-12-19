import { BadRequestException, NotFoundException } from '@nestjs/common';
import { stripeSdkMock } from '../../testing/stripe-sdk.mock';
import { Test, TestingModule } from '@nestjs/testing';
import Stripe from 'stripe';
import { StripeService } from '../stripe.service';
import { TestModuleMetaData } from './constants';

describe('ChargeService', () => {
    let service: StripeService;
    let stripeMock: jest.Mocked<Stripe>;

    beforeEach(async () => {
        jest.clearAllMocks();
        const module: TestingModule = await Test.createTestingModule(TestModuleMetaData).compile();
        service = module.get(StripeService);
        stripeMock = stripeSdkMock as unknown as jest.Mocked<Stripe>;
    });

    it('creates a charge', async () => {
        // @ts-expect-error jest mock
        stripeMock.charges.create.mockResolvedValue({ id: 'ch_1' });
        await service.charge.create({ amount: 100, currency: 'usd' });
        expect(stripeMock.charges.create).toHaveBeenCalledWith({ amount: 100, currency: 'usd' });
    });

    it('requires amount and currency', async () => {
        await expect(service.charge.create({} as Stripe.ChargeCreateParams)).rejects.toThrow(BadRequestException);
    });

    it('retrieves a charge', async () => {
        // @ts-expect-error jest mock
        stripeMock.charges.retrieve.mockResolvedValue({ id: 'ch_1' });
        await service.charge.retrieve('ch_1');
        expect(stripeMock.charges.retrieve).toHaveBeenCalledWith('ch_1');
    });

    it('requires charge id to retrieve', async () => {
        await expect(service.charge.retrieve('')).rejects.toThrow(BadRequestException);
    });

    it('maps Stripe errors via BaseService.execute', async () => {
        const StripeActual = jest.requireActual('stripe').default;
        const error = new StripeActual.errors.StripeInvalidRequestError({
            message: 'No such charge',
            type: 'invalid_request_error',
        });
        Object.defineProperty(error, 'statusCode', { value: 404 });
        // @ts-expect-error jest mock
        stripeMock.charges.create.mockRejectedValue(error);

        await expect(service.charge.create({ amount: 100, currency: 'usd' })).rejects.toThrow(NotFoundException);
    });
});