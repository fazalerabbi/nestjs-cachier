import { Test } from '@nestjs/testing';
import Stripe from 'stripe';
import { BillableInvoiceService } from './billable-invoice.service';
import { StripeService } from '../../services/stripe.service';

describe('BillableInvoiceService', () => {
    let service: BillableInvoiceService;
    const invoice = {
        list: jest.fn(),
        retrieveUpcoming: jest.fn(),
        createPreview: jest.fn(),
        pay: jest.fn(),
    };

    beforeEach(async () => {
        Object.values(invoice).forEach((fn) => fn.mockReset());
        const moduleRef = await Test.createTestingModule({
            providers: [BillableInvoiceService, { provide: StripeService, useValue: { invoice } }],
        }).compile();
        service = moduleRef.get(BillableInvoiceService);
    });

    it('lists and previews invoices for billable', async () => {
        invoice.list.mockResolvedValue({ data: [] });
        invoice.retrieveUpcoming.mockResolvedValue({ id: 'in_upcoming' });
        invoice.createPreview.mockResolvedValue({ id: 'in_preview' });

        await service.listForBillable({ id: 'u1', stripeId: 'cus_1' });
        await service.upcomingForBillable({ id: 'u1', stripeId: 'cus_1' }, { subscription: 'sub_1' });
        await service.previewSubscriptionChange({ customer: 'cus_1', subscription: 'sub_1' });

        expect(invoice.list).toHaveBeenCalledWith({ customer: 'cus_1' }, undefined);
        expect(invoice.retrieveUpcoming).toHaveBeenCalledWith(
            { customer: 'cus_1', subscription: 'sub_1' },
            undefined,
        );
        expect(invoice.createPreview).toHaveBeenCalled();
    });

    it('returns invoice urls and pays open invoices', async () => {
        const stripeInvoice = {
            hosted_invoice_url: 'https://hosted',
            invoice_pdf: 'https://pdf',
        } as Stripe.Invoice;

        expect(service.getInvoiceUrls(stripeInvoice)).toEqual({
            hostedInvoiceUrl: 'https://hosted',
            invoicePdf: 'https://pdf',
        });

        invoice.pay.mockResolvedValue(stripeInvoice);
        await service.payInvoice('in_1', { payment_method: 'pm_1' });
        expect(invoice.pay).toHaveBeenCalledWith('in_1', { payment_method: 'pm_1' }, undefined);
    });
});