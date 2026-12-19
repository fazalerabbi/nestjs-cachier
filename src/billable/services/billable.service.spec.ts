import { Test } from '@nestjs/testing';
import Stripe from 'stripe';
import { StripeService } from '../../services/stripe.service';
import { CustomerService } from '../../services/stripe/customer.service';
import { BillableService } from './billable.service';
import { InMemoryBillableRepository } from '../testing/in-memory-billable.repository';
import { BillableEntity } from '../interfaces/billable-fields.interface';

describe('BillableService', () => {
    let service: BillableService;
    let customerService: { create: jest.Mock; update: jest.Mock; retrieve: jest.Mock };
    let paymentMethodService: { attach: jest.Mock; detach: jest.Mock; list: jest.Mock };
    let paymentIntentService: { create: jest.Mock };
    let billingPortalService: { createSession: jest.Mock };
    let setupIntentService: { create: jest.Mock };
    let repository: InMemoryBillableRepository<BillableEntity>;

    beforeEach(async () => {
        customerService = {
            create: jest.fn(),
            update: jest.fn(),
            retrieve: jest.fn(),
        };
        paymentMethodService = { attach: jest.fn(), detach: jest.fn(), list: jest.fn() };
        paymentIntentService = { create: jest.fn() };
        billingPortalService = { createSession: jest.fn() };
        setupIntentService = { create: jest.fn() };

        const moduleRef = await Test.createTestingModule({
            providers: [
                BillableService,
                {
                    provide: StripeService,
                    useValue: {
                        customer: customerService,
                        paymentMethod: paymentMethodService,
                        paymentIntent: paymentIntentService,
                        billingPortal: billingPortalService,
                        setupIntent: setupIntentService,
                    },
                },
            ],
        }).compile();

        service = moduleRef.get(BillableService);
        repository = new InMemoryBillableRepository();
    });

    it('creates Stripe customer when missing', async () => {
        customerService.create.mockResolvedValue({ id: 'cus_new' } as Stripe.Customer);

        const user = await repository.save({
            id: 'u1',
            email: 'buyer@example.com',
            name: 'Buyer',
        });

        const result = await service.ensureStripeCustomer(user, repository);

        expect(customerService.create).toHaveBeenCalled();
        expect(result.stripeId).toBe('cus_new');
        expect((await repository.findById('u1'))?.stripeId).toBe('cus_new');
    });

    it('skips create when stripe id exists', async () => {
        const user = await repository.save({ id: 'u2', stripeId: 'cus_existing' });
        await service.ensureStripeCustomer(user, repository);
        expect(customerService.create).not.toHaveBeenCalled();
    });

    it('syncs billable fields to Stripe', async () => {
        customerService.update.mockResolvedValue({ id: 'cus_1' } as Stripe.Customer);

        await service.syncBillableToStripe({
            id: 'u3',
            stripeId: 'cus_1',
            email: 'new@example.com',
        });

        expect(customerService.update).toHaveBeenCalledWith(
            'cus_1',
            expect.objectContaining({ email: 'new@example.com' }),
            undefined,
        );
    });

    it('clears stripe id when customer was deleted', async () => {
        customerService.retrieve.mockResolvedValue({
            id: 'cus_del',
            object: 'customer',
            deleted: true,
        });

        const user = await repository.save({
            id: 'u4',
            stripeId: 'cus_del',
            pmType: 'card',
            pmLastFour: '1111',
        });

        const refreshed = await service.refreshBillableFromStripe(user, repository);

        expect(refreshed.stripeId).toBeNull();
        expect(refreshed.pmType).toBeNull();
    });

    it('creates billing portal session for billable customer', async () => {
        billingPortalService.createSession.mockResolvedValue({ url: 'https://billing' });

        const session = await service.createBillingPortalSession(
            { id: 'u5', stripeId: 'cus_1' },
            'https://app.example.com',
        );

        expect(session.url).toBe('https://billing');
        expect(billingPortalService.createSession).toHaveBeenCalledWith(
            expect.objectContaining({ customer: 'cus_1', return_url: 'https://app.example.com' }),
            undefined,
        );
    });

    it('exposes billable status helpers', () => {
        const entity = { id: 'u0', stripeId: 'cus_0', trialEndsAt: new Date(Date.now() + 60_000) };
        expect(service.hasStripeId(entity)).toBe(true);
        expect(service.stripeId(entity)).toBe('cus_0');
        expect(service.onTrial(entity)).toBe(true);
    });

    it('refreshes billable from active Stripe customer', async () => {
        customerService.retrieve.mockResolvedValue({
            id: 'cus_1',
            object: 'customer',
            invoice_settings: {
                default_payment_method: {
                    type: 'card',
                    card: { last4: '4242' },
                },
            },
        });

        const user = await repository.save({ id: 'u7', stripeId: 'cus_1' });
        const refreshed = await service.refreshBillableFromStripe(user, repository);
        expect(refreshed.pmType).toBe('card');
        expect(refreshed.pmLastFour).toBe('4242');
    });

    it('lists, attaches, and deletes payment methods', async () => {
        paymentMethodService.list.mockResolvedValue({ data: [] });
        paymentMethodService.attach.mockResolvedValue({ id: 'pm_1' });
        paymentMethodService.detach.mockResolvedValue({ id: 'pm_1' });

        await service.listPaymentMethods({ id: 'u8', stripeId: 'cus_1' });
        await service.attachPaymentMethod({ id: 'u8', stripeId: 'cus_1' }, 'pm_1');
        await service.deletePaymentMethod('pm_1');

        expect(paymentMethodService.list).toHaveBeenCalled();
        expect(paymentMethodService.attach).toHaveBeenCalledWith('pm_1', { customer: 'cus_1' }, undefined);
        expect(paymentMethodService.detach).toHaveBeenCalledWith('pm_1', undefined);
    });

    it('updates default payment method via customer update and refresh', async () => {
        customerService.update.mockResolvedValue({ id: 'cus_1' });
        customerService.retrieve.mockResolvedValue({ id: 'cus_1', object: 'customer' });
        const user = await repository.save({ id: 'u9', stripeId: 'cus_1' });

        await service.updateDefaultPaymentMethod(user, repository, 'pm_default');
        expect(customerService.update).toHaveBeenCalledWith(
            'cus_1',
            { invoice_settings: { default_payment_method: 'pm_default' } },
            undefined,
        );
    });

    it('creates setup intent and payment intent for billable customer', async () => {
        setupIntentService.create.mockResolvedValue({ id: 'seti_1' });
        paymentIntentService.create.mockResolvedValue({ id: 'pi_1' });

        await service.createSetupIntent({ id: 'u10', stripeId: 'cus_1' }, { usage: 'off_session' });
        await service.createPaymentIntent({ id: 'u10', stripeId: 'cus_1' }, { amount: 100, currency: 'usd' });

        expect(setupIntentService.create).toHaveBeenCalled();
        expect(paymentIntentService.create).toHaveBeenCalledWith(
            expect.objectContaining({ customer: 'cus_1', amount: 100 }),
            undefined,
        );
    });

    it('charges off-session with confirm', async () => {
        paymentIntentService.create.mockResolvedValue({ id: 'pi_off' });

        await service.chargeOffSession({ id: 'u6', stripeId: 'cus_1' }, { amount: 500, currency: 'usd' });

        expect(paymentIntentService.create).toHaveBeenCalledWith(
            expect.objectContaining({
                customer: 'cus_1',
                off_session: true,
                confirm: true,
                amount: 500,
                currency: 'usd',
            }),
            undefined,
        );
    });
});