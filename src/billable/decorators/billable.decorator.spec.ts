import 'reflect-metadata';
import { BILLABLE_METADATA_KEY, Billable } from './billable.decorator';

describe('Billable decorator', () => {
    it('sets billable metadata on class', () => {
        @Billable()
        class User {}

        const metadata = Reflect.getMetadata(BILLABLE_METADATA_KEY, User);
        expect(metadata).toBe(true);
    });
});