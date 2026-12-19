import { BadRequestException, ConflictException, HttpException, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { isStripeError, mapStripeError } from './stripe-error.util';

const StripeActual = jest.requireActual('stripe').default;

function stripeError(status: number, message = 'stripe error') {
    const error = new StripeActual.errors.StripeInvalidRequestError({
        message,
        type: 'invalid_request_error',
    });
    Object.defineProperty(error, 'statusCode', { value: status });
    return error;
}

describe('mapStripeError', () => {
    it('isStripeError detects stripe-shaped errors', () => {
        expect(isStripeError(stripeError(400))).toBe(true);
        expect(isStripeError(new Error('nope'))).toBe(false);
        expect(isStripeError(null)).toBe(false);
    });
    it('maps Stripe 400 errors to BadRequestException', () => {
        const error = new StripeActual.errors.StripeInvalidRequestError({
            message: 'Bad param',
            type: 'invalid_request_error',
        });
        Object.defineProperty(error, 'statusCode', { value: 400 });

        expect(() => mapStripeError(error)).toThrow(BadRequestException);
    });

    it('maps Stripe 404 errors to NotFoundException', () => {
        const error = new StripeActual.errors.StripeInvalidRequestError({
            message: 'Missing',
            type: 'invalid_request_error',
        });
        Object.defineProperty(error, 'statusCode', { value: 404 });

        expect(() => mapStripeError(error)).toThrow(NotFoundException);
    });

    it('maps 409 to ConflictException', () => {
        expect(() => mapStripeError(stripeError(409))).toThrow(ConflictException);
    });

    it('maps 5xx to InternalServerErrorException', () => {
        expect(() => mapStripeError(stripeError(503))).toThrow(InternalServerErrorException);
    });

    it('maps other statuses to HttpException', () => {
        try {
            mapStripeError(stripeError(402, 'payment required'));
        } catch (error) {
            expect(error).toBeInstanceOf(HttpException);
            expect((error as HttpException).getStatus()).toBe(402);
        }
    });

    it('rethrows non-Stripe errors', () => {
        expect(() => mapStripeError(new Error('other'))).toThrow('other');
    });
});