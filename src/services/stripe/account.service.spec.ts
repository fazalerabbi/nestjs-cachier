import {StripeService} from "../stripe.service";
import { stripeSdkMock } from '../../testing/stripe-sdk.mock';
import Stripe from "stripe";
import {Test, TestingModule} from "@nestjs/testing";
import {TestModuleMetaData} from "./constants";

describe('Account', () => {
    let service: StripeService;
    let stripeMock: jest.Mocked<Stripe>;

    const accountOptions = { country: 'US', email: 'customer@example.com'};
    const createdAccount = { id: 'acct_test', ...accountOptions };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule(TestModuleMetaData).compile();

        service = module.get<StripeService>(StripeService);
        stripeMock = stripeSdkMock as unknown as jest.Mocked<Stripe>;
    });

    describe('AccountCreate', () => {
        it('should create an Account', async () => {
            // @ts-ignore
            stripeMock.accounts.create.mockResolvedValue(createdAccount);

            const result = await service.account.create(accountOptions as Stripe.AccountCreateParams);
            expect(result.id).toEqual('acct_test');

            expect(result).toEqual(createdAccount);
            expect(stripeMock.accounts.create).toHaveBeenCalledWith(accountOptions);
        });

        it('should create express accounts via helper', async () => {
            // @ts-ignore
            stripeMock.accounts.create.mockResolvedValue({ id: 'acct_express', type: 'express' });
            const result = await service.account.createExpress({ email: 'seller@example.com' });
            expect(result.type).toBe('express');
            expect(stripeMock.accounts.create).toHaveBeenCalledWith(
                expect.objectContaining({ type: 'express', email: 'seller@example.com' }),
            );
        });
    });

    describe('AccountUpdate', () => {
        it('should update an Account', async () => {
            // @ts-ignore
            stripeMock.accounts.update.mockResolvedValue(createdAccount);

            const result = await service.account.update('acct_test', accountOptions as Stripe.AccountUpdateParams);
            expect(result.id).toEqual('acct_test');

            expect(result).toEqual(createdAccount);
            expect(stripeMock.accounts.update).toHaveBeenCalledWith('acct_test', accountOptions);
        });

        it('should throw an error when the account ID is not provided', async () => {
            await expect(service.account.update('', {} as Stripe.AccountUpdateParams)).rejects.toThrow('Account ID is required');
        });
    });

    describe('AccountRetrieve', () => {
        it('should retrieve an Account', async () => {
            // @ts-ignore
            stripeMock.accounts.retrieve.mockResolvedValue(createdAccount);

            const result = await service.account.retrieve('acct_test');
            expect(result.id).toEqual('acct_test');

            expect(result).toEqual(createdAccount);
            expect(stripeMock.accounts.retrieve).toHaveBeenCalledWith('acct_test');
        });

        it('should throw an error when the account ID is not provided', async () => {
            await expect(service.account.retrieve('')).rejects.toThrow('Account ID is required');
        });
    });

    describe('Onboarding helpers', () => {
        it('detects onboarding completion', async () => {
            expect(
                service.account.isOnboardingComplete({
                    details_submitted: true,
                    charges_enabled: true,
                } as Stripe.Account),
            ).toBe(true);
            expect(
                service.account.isOnboardingComplete({
                    details_submitted: false,
                    charges_enabled: true,
                } as Stripe.Account),
            ).toBe(false);

            // @ts-ignore
            stripeMock.accounts.retrieve.mockResolvedValue({
                id: 'acct_test',
                details_submitted: true,
                charges_enabled: true,
            });
            await expect(service.account.isOnboardingCompleteById('acct_test')).resolves.toBe(true);
        });
    });
});
