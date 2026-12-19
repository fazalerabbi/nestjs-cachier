import { BadRequestException } from '@nestjs/common';
import { BillableEntity } from '../interfaces/billable-fields.interface';

export function hasStripeId(entity: BillableEntity): boolean {
    return Boolean(entity.stripeId);
}

export function requireStripeId(entity: BillableEntity): string {
    if (!entity.stripeId) {
        throw new BadRequestException('Billable entity does not have a Stripe customer id');
    }
    return entity.stripeId;
}

export function onTrial(entity: BillableEntity, now: Date = new Date()): boolean {
    return entity.trialEndsAt instanceof Date && entity.trialEndsAt.getTime() > now.getTime();
}