import { BillableEntity } from './billable-fields.interface';

/**
 * Application-owned persistence for billable models (TypeORM, Prisma, Mongoose, etc.).
 */
export interface BillableRepository<T extends BillableEntity = BillableEntity> {
    findById(id: T['id']): Promise<T | null>;
    save(entity: T): Promise<T>;
}