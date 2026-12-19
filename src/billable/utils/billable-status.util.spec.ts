import { BadRequestException } from '@nestjs/common';
import { hasStripeId, onTrial, requireStripeId } from './billable-status.util';

describe('billable status utils', () => {
    it('detects stripe id presence', () => {
        expect(hasStripeId({ id: '1', stripeId: 'cus_x' })).toBe(true);
        expect(hasStripeId({ id: '1', stripeId: null })).toBe(false);
    });

    it('requires stripe id', () => {
        expect(() => requireStripeId({ id: '1' })).toThrow(BadRequestException);
        expect(requireStripeId({ id: '1', stripeId: 'cus_x' })).toBe('cus_x');
    });

    it('checks trial window', () => {
        const future = new Date(Date.now() + 60_000);
        const past = new Date(Date.now() - 60_000);
        expect(onTrial({ id: '1', trialEndsAt: future })).toBe(true);
        expect(onTrial({ id: '1', trialEndsAt: past })).toBe(false);
    });
});