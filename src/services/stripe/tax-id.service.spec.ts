import { BadRequestException } from '@nestjs/common';
import { stripeSdkMock } from '../../testing/stripe-sdk.mock';
import { Test, TestingModule } from '@nestjs/testing';
import Stripe from 'stripe';
import { StripeService } from '../stripe.service';
import { TestModuleMetaData } from './constants';

describe('TaxIdService', () => {
    let service: StripeService;
    let stripeMock: jest.Mocked<Stripe>;

    beforeEach(async () => {
        jest.clearAllMocks();
        const module: TestingModule = await Test.createTestingModule(TestModuleMetaData).compile();
        service = module.get(StripeService);
        stripeMock = stripeSdkMock as unknown as jest.Mocked<Stripe>;
    });

    it('manages customer tax ids', async () => {
        // @ts-expect-error jest mock
        stripeMock.customers.createTaxId.mockResolvedValue({ id: 'txi_1' });
        // @ts-expect-error jest mock
        stripeMock.customers.listTaxIds.mockResolvedValue({ data: [] });
        // @ts-expect-error jest mock
        stripeMock.customers.deleteTaxId.mockResolvedValue({ id: 'txi_1', deleted: true });

        await service.taxId.create('cus_1', { type: 'eu_vat', value: 'DE123' });
        await service.taxId.list('cus_1');
        await service.taxId.del('cus_1', 'txi_1');

        expect(stripeMock.customers.createTaxId).toHaveBeenCalledWith('cus_1', {
            type: 'eu_vat',
            value: 'DE123',
        });
        expect(stripeMock.customers.listTaxIds).toHaveBeenCalledWith('cus_1');
        expect(stripeMock.customers.deleteTaxId).toHaveBeenCalledWith('cus_1', 'txi_1');
    });

    it('validates ids', async () => {
        await expect(service.taxId.create('', { type: 'eu_vat', value: 'x' })).rejects.toThrow(BadRequestException);
        await expect(service.taxId.list('')).rejects.toThrow(BadRequestException);
        await expect(service.taxId.del('', 'txi_1')).rejects.toThrow(BadRequestException);
        await expect(service.taxId.del('cus_1', '')).rejects.toThrow(BadRequestException);
    });
});