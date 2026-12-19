/**
 * Local subscription row (Laravel `subscriptions` table equivalent).
 */
export interface SubscriptionRecord<TBillableId = string> {
    id: string;
    billableId: TBillableId;
    /** Named subscription (multiple per customer). */
    name: string;
    stripeId: string;
    stripeStatus: string;
    stripePrice?: string | null;
    quantity?: number | null;
    trialEndsAt?: Date | null;
    /** Cancel grace / scheduled end. */
    endsAt?: Date | null;
}