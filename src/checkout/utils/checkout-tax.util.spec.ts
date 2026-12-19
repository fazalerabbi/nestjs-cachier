import { checkoutTaxCollectionOptions } from './checkout-tax.util';

describe('checkoutTaxCollectionOptions', () => {
    it('enables automatic tax and tax id collection by default', () => {
        const opts = checkoutTaxCollectionOptions();
        expect(opts.automatic_tax?.enabled).toBe(true);
        expect(opts.tax_id_collection?.enabled).toBe(true);
        expect(opts.customer_update).toEqual({ name: 'auto', address: 'auto' });
    });

    it('can disable tax id collection', () => {
        const opts = checkoutTaxCollectionOptions(true, false);
        expect(opts.tax_id_collection).toBeUndefined();
        expect(opts.customer_update).toBeUndefined();
    });
});