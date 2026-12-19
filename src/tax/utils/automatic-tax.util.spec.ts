import { customerTaxIdParams, subscriptionAutomaticTax } from './automatic-tax.util';

describe('automatic-tax.util', () => {
    it('builds subscription automatic tax params', () => {
        expect(subscriptionAutomaticTax()).toEqual({ automatic_tax: { enabled: true } });
        expect(subscriptionAutomaticTax(false)).toEqual({ automatic_tax: { enabled: false } });
    });

    it('builds customer tax id create params', () => {
        expect(customerTaxIdParams('eu_vat', 'DE123')).toEqual({ type: 'eu_vat', value: 'DE123' });
    });
});