import Stripe from "stripe";
import { stripeSdkMock } from '../../testing/stripe-sdk.mock';
import {Test, TestingModule} from "@nestjs/testing";
import {StripeService} from "../stripe.service";
import {TestModuleMetaData} from "./constants";

describe('AccountLink', () => {
    let service: StripeService;
    let stripeMock: jest.Mocked<Stripe>;

    const accountId = 'acct_test';
    const accountLinkOptions = { account: accountId, refresh_url: 'https://example.com', return_url: 'https://example.com' };
    const createdAccountLink = { url: 'https://connect.stripe.com/setup/c/'+accountId };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule(TestModuleMetaData).compile();

        service = module.get<StripeService>(StripeService);
        stripeMock = stripeSdkMock as unknown as jest.Mocked<Stripe>;
    });

    describe('AccountLinkCreate', () => {
        it('should create an AccountLink', async () => {
            // @ts-ignore
            stripeMock.accountLinks.create.mockResolvedValue(createdAccountLink);

            const result = await service.accountLink.create(accountId, accountLinkOptions as Stripe.AccountLinkCreateParams);

            expect(result).toEqual(createdAccountLink);
            expect(stripeMock.accountLinks.create).toHaveBeenCalledWith(accountLinkOptions);
        });

        it('requires account id', async () => {
            const { BadRequestException } = await import('@nestjs/common');
            await expect(
                service.accountLink.create('', { type: 'account_onboarding' } as Stripe.AccountLinkCreateParams),
            ).rejects.toThrow(BadRequestException);
        });

        it('creates onboarding and update links', async () => {
            // @ts-ignore
            stripeMock.accountLinks.create.mockResolvedValue(createdAccountLink);

            await service.accountLink.createOnboardingLink(accountId, 'https://refresh', 'https://return');
            await service.accountLink.createAccountUpdateLink(accountId, 'https://refresh', 'https://return');

            expect(stripeMock.accountLinks.create).toHaveBeenCalledWith(
                expect.objectContaining({ type: 'account_onboarding', account: accountId }),
            );
            expect(stripeMock.accountLinks.create).toHaveBeenCalledWith(
                expect.objectContaining({ type: 'account_update', account: accountId }),
            );
        });
    });

});