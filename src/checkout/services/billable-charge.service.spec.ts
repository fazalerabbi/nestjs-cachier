import { Test } from '@nestjs/testing';
import { BillableChargeService } from './billable-charge.service';
import { StripeService } from '../../services/stripe.service';

describe('BillableChargeService', () => {
    let service: BillableChargeService;
    const charge = { create: jest.fn() };
    const refund = { create: jest.fn() };

    beforeEach(async () => {
        charge.create.mockReset();
        refund.create.mockReset();
        const moduleRef = await Test.createTestingModule({
            providers: [
                BillableChargeService,
                { provide: StripeService, useValue: { charge, refund } },
            ],
        }).compile();
        service = moduleRef.get(BillableChargeService);
    });

    it('creates charge for billable customer', async () => {
        charge.create.mockResolvedValue({ id: 'ch_1' });
        await service.createCharge({ id: 'u1', stripeId: 'cus_1' }, { amount: 100, currency: 'usd' });
        expect(charge.create).toHaveBeenCalledWith(
            { customer: 'cus_1', amount: 100, currency: 'usd' },
            undefined,
        );
    });

    it('creates refund', async () => {
        refund.create.mockResolvedValue({ id: 're_1' });
        await service.createRefund({ charge: 'ch_1' });
        expect(refund.create).toHaveBeenCalledWith({ charge: 'ch_1' }, undefined);
    });
});