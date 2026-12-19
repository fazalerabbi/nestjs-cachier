/**
 * Matches Stripe webhook event types against patterns.
 * Supports `*` suffix (`invoice.*`) and `.*` suffix (`customer.subscription.*`).
 */
export function eventTypeMatches(pattern: string, eventType: string): boolean {
    if (pattern.endsWith('.*')) {
        const prefix = pattern.slice(0, -2);
        return eventType === prefix || eventType.startsWith(`${prefix}.`);
    }

    if (pattern.endsWith('*')) {
        const prefix = pattern.slice(0, -1);
        return eventType.startsWith(prefix);
    }

    return pattern === eventType;
}