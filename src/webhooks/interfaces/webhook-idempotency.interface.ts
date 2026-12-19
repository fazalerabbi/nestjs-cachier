/**
 * Persist processed Stripe event IDs to avoid duplicate handling on webhook retries.
 * Use Redis, SQL, or DynamoDB in production.
 */
export interface WebhookIdempotencyStore {
    hasProcessed(eventId: string): Promise<boolean>;
    markProcessed(eventId: string): Promise<void>;
}