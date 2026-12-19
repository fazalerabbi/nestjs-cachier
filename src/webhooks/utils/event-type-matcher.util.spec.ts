import { eventTypeMatches } from './event-type-matcher.util';

describe('eventTypeMatches', () => {
    it('matches exact event types', () => {
        expect(eventTypeMatches('invoice.paid', 'invoice.paid')).toBe(true);
        expect(eventTypeMatches('invoice.paid', 'invoice.payment_failed')).toBe(false);
    });

    it('matches wildcard suffix patterns', () => {
        expect(eventTypeMatches('invoice.*', 'invoice.paid')).toBe(true);
        expect(eventTypeMatches('invoice.*', 'invoice.payment_failed')).toBe(true);
        expect(eventTypeMatches('invoice.*', 'customer.updated')).toBe(false);
    });

    it('matches .* group patterns', () => {
        expect(eventTypeMatches('customer.subscription.*', 'customer.subscription.updated')).toBe(true);
        expect(eventTypeMatches('customer.subscription.*', 'customer.subscription')).toBe(true);
        expect(eventTypeMatches('customer.subscription.*', 'customer.updated')).toBe(false);
    });

    it('matches star suffix without dot', () => {
        expect(eventTypeMatches('invoice*', 'invoice.paid')).toBe(true);
        expect(eventTypeMatches('invoice*', 'invoicing')).toBe(false);
    });
});