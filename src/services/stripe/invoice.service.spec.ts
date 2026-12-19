import { Test, TestingModule } from '@nestjs/testing';
import { stripeSdkMock } from '../../testing/stripe-sdk.mock';
import { BadRequestException } from '@nestjs/common';
import Stripe from 'stripe';
import { StripeService } from '../stripe.service';
import { TestModuleMetaData } from './constants';

describe('InvoiceService', () => {
    let service: StripeService;
    let stripeMock: jest.Mocked<Stripe>;

    beforeEach(async () => {
        jest.clearAllMocks();
        const module: TestingModule = await Test.createTestingModule(TestModuleMetaData).compile();
        service = module.get(StripeService);
        stripeMock = stripeSdkMock as unknown as jest.Mocked<Stripe>;
    });

    it('lists invoices for customer', async () => {
        // @ts-expect-error jest mock
        stripeMock.invoices.list.mockResolvedValue({ data: [] });
        await service.invoice.list({ customer: 'cus_1' });
        expect(stripeMock.invoices.list).toHaveBeenCalledWith({ customer: 'cus_1' });
    });

    it('requires customer for upcoming invoice', async () => {
        await expect(service.invoice.retrieveUpcoming({} as Stripe.InvoiceRetrieveUpcomingParams)).rejects.toThrow(
            BadRequestException,
        );
    });

    it('retrieves, previews, and pays invoices', async () => {
        // @ts-expect-error jest mock
        stripeMock.invoices.retrieve.mockResolvedValue({ id: 'in_1' });
        // @ts-expect-error jest mock
        stripeMock.invoices.createPreview.mockResolvedValue({ id: 'in_prev' });
        // @ts-expect-error jest mock
        stripeMock.invoices.retrieveUpcoming.mockResolvedValue({ id: 'in_up' });
        // @ts-expect-error jest mock
        stripeMock.invoices.pay.mockResolvedValue({ id: 'in_1', status: 'paid' });

        await service.invoice.retrieve('in_1');
        await service.invoice.createPreview({ customer: 'cus_1' });
        await service.invoice.retrieveUpcoming({ customer: 'cus_1' });
        await service.invoice.pay('in_1');

        expect(stripeMock.invoices.retrieve).toHaveBeenCalledWith('in_1', {});
        expect(stripeMock.invoices.pay).toHaveBeenCalledWith('in_1', {});
    });

    it('requires invoice id for retrieve and pay', async () => {
        await expect(service.invoice.retrieve('')).rejects.toThrow(BadRequestException);
        await expect(service.invoice.pay('')).rejects.toThrow(BadRequestException);
    });
});