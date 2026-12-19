import { SubscriptionRecord } from './subscription-record.interface';

export interface SubscriptionRepository<TBillableId = string> {
    findById(id: string): Promise<SubscriptionRecord<TBillableId> | null>;
    findByName(billableId: TBillableId, name: string): Promise<SubscriptionRecord<TBillableId> | null>;
    findActiveByBillable(billableId: TBillableId): Promise<SubscriptionRecord<TBillableId>[]>;
    save(record: SubscriptionRecord<TBillableId>): Promise<SubscriptionRecord<TBillableId>>;
}