import { getInvoiceUrls } from './invoice-url.util';

describe('getInvoiceUrls', () => {
    it('extracts hosted and pdf urls when present', () => {
        expect(
            getInvoiceUrls({
                hosted_invoice_url: 'https://hosted',
                invoice_pdf: 'https://pdf',
            } as any),
        ).toEqual({
            hostedInvoiceUrl: 'https://hosted',
            invoicePdf: 'https://pdf',
        });
    });

    it('returns null when urls are missing', () => {
        expect(getInvoiceUrls({} as any)).toEqual({
            hostedInvoiceUrl: null,
            invoicePdf: null,
        });
    });
});