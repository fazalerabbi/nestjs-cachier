import {
    BadRequestException,
    ConflictException,
    HttpException,
    InternalServerErrorException,
    NotFoundException,
} from '@nestjs/common';
import Stripe from 'stripe';

export function isStripeError(error: unknown): error is Stripe.errors.StripeError {
    return (
        typeof error === 'object' &&
        error !== null &&
        'statusCode' in error &&
        'type' in error &&
        typeof (error as Stripe.errors.StripeError).type === 'string'
    );
}

export function mapStripeError(error: unknown): never {
    if (!isStripeError(error)) {
        throw error;
    }

    const status = error.statusCode ?? 500;
    const message = error.message;

    switch (status) {
        case 400:
            throw new BadRequestException(message);
        case 404:
            throw new NotFoundException(message);
        case 409:
            throw new ConflictException(message);
        default:
            if (status >= 500) {
                throw new InternalServerErrorException(message);
            }
            throw new HttpException(message, status);
    }
}