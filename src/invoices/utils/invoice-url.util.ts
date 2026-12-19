import Stripe from 'stripe';

export function getInvoiceUrls(invoice: Stripe.Invoice): {
    hostedInvoiceUrl: string | null;
    invoicePdf: string | null;
} {
    return {
        hostedInvoiceUrl: invoice.hosted_invoice_url ?? null,
        invoicePdf: invoice.invoice_pdf ?? null,
    };
}