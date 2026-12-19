import { InMemoryBillableRepository } from './in-memory-billable.repository';

describe('InMemoryBillableRepository', () => {
    it('uses custom id key function', async () => {
        const repo = new InMemoryBillableRepository<{ id: string; stripeId?: string | null }>((id) => `key:${id}`);
        await repo.save({ id: '42', stripeId: 'cus_1' });
        expect(await repo.findById('42')).toMatchObject({ stripeId: 'cus_1' });
        expect(await repo.findById('99')).toBeNull();
    });
});