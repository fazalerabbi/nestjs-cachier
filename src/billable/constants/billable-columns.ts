/**
 * Suggested persistence column / property names (mirrors common Cashier migrations).
 */
export const BILLABLE_COLUMN_NAMES = {
    stripeId: 'stripe_id',
    pmType: 'pm_type',
    pmLastFour: 'pm_last_four',
    trialEndsAt: 'trial_ends_at',
} as const;