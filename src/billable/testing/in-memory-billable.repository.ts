import { BillableEntity } from '../interfaces/billable-fields.interface';
import { BillableRepository } from '../interfaces/billable-repository.interface';

export class InMemoryBillableRepository<T extends BillableEntity> implements BillableRepository<T> {
    private readonly store = new Map<string, T>();

    constructor(private readonly idToKey: (id: T['id']) => string = (id) => String(id)) {}

    async findById(id: T['id']): Promise<T | null> {
        return this.store.get(this.idToKey(id)) ?? null;
    }

    async save(entity: T): Promise<T> {
        this.store.set(this.idToKey(entity.id), { ...entity });
        return entity;
    }
}