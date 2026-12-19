import { Test } from '@nestjs/testing';
import { BillableTaxService } from './billable-tax.service';
import { StripeService } from '../../services/stripe.service';

describe('BillableTaxService', () => {
    let service: BillableTaxService;
    const taxId = { create: jest.fn(), list: jest.fn(), del: jest.fn() };

    beforeEach(async () => {
        Object.values(taxId).forEach((fn) => fn.mockReset());
        const moduleRef = await Test.createTestingModule({
            providers: [BillableTaxService, { provide: StripeService, useValue: { taxId } }],
        }).compile();
        service = moduleRef.get(BillableTaxService);
    });

    it('manages tax ids on billable customer', async () => {
        taxId.create.mockResolvedValue({ id: 'txi_1' });
        taxId.list.mockResolvedValue({ data: [] });
        taxId.del.mockResolvedValue({ deleted: true });

        const billable = { id: 'u1', stripeId: 'cus_1' };
        await service.addTaxId(billable, 'eu_vat', 'DE123');
        await service.listTaxIds(billable);
        await service.removeTaxId(billable, 'txi_1');

        expect(taxId.create).toHaveBeenCalledWith('cus_1', { type: 'eu_vat', value: 'DE123' }, undefined);
        expect(taxId.list).toHaveBeenCalledWith('cus_1', undefined);
        expect(taxId.del).toHaveBeenCalledWith('cus_1', 'txi_1', undefined);
    });
});