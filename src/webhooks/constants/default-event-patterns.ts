/** Common Stripe webhook patterns (Laravel Cashier–style coverage). */
export const CASHIER_DEFAULT_WEBHOOK_EVENT_PATTERNS = {
    subscriptions: ['customer.subscription.*'],
    invoices: ['invoice.*'],
    paymentIntents: ['payment_intent.*'],
    connect: ['account.updated', 'capability.updated'],
    customers: ['customer.updated', 'customer.deleted'],
} as const;