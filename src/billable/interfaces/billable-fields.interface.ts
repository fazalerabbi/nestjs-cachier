/**
 * Stripe billing fields typically stored on the billable database record (Laravel Cashier–style).
 */
export interface BillableStripeFields {
    stripeId?: string | null;
    pmType?: string | null;
    pmLastFour?: string | null;
    trialEndsAt?: Date | null;
}

/**
 * Minimum billable record used by {@link BillableService}.
 */
export interface BillableEntity<TId = string> extends BillableStripeFields {
    id: TId;
    email?: string | null;
    name?: string | null;
}