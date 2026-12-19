import { SubscriptionRecord } from '../interfaces/subscription-record.interface';
import { SubscriptionRepository } from '../interfaces/subscription-repository.interface';
import { subscriptionIsActive } from '../utils/subscription-status.util';

export class InMemorySubscriptionRepository implements SubscriptionRepository {
    private readonly store = new Map<string, SubscriptionRecord>();

    async findById(id: string): Promise<SubscriptionRecord | null> {
        return this.store.get(id) ?? null;
    }

    async findByName(billableId: string, name: string): Promise<SubscriptionRecord | null> {
        for (const record of this.store.values()) {
            if (record.billableId === billableId && record.name === name) {
                return record;
            }
        }
        return null;
    }

    async findActiveByBillable(billableId: string): Promise<SubscriptionRecord[]> {
        return [...this.store.values()].filter(
            (r) => r.billableId === billableId && subscriptionIsActive(r.stripeStatus),
        );
    }

    async save(record: SubscriptionRecord): Promise<SubscriptionRecord> {
        this.store.set(record.id, { ...record });
        return record;
    }
}