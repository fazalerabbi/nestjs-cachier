import Stripe from 'stripe';
import { stripeSdkMock } from '../../testing/stripe-sdk.mock';
import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { StripeService } from '../stripe.service';
import { ConfigService } from '../config.service';
import { convertObjectToString } from '../../utils';
import { TestModuleMetaData } from './constants';

describe('Customer', () => {
    let service: StripeService;
    let stripeMock: jest.Mocked<Stripe>;

    const customerName = 'Test Customer';
    const createdCustomer = { id: 'cus_test', name: customerName } as Stripe.CustomerCreateParams;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule(TestModuleMetaData).compile();

        service = module.get<StripeService>(StripeService);
        stripeMock = stripeSdkMock as unknown as jest.Mocked<Stripe>;
    });

    describe('CustomerCreate', () => {
        it('should create a customer', async () => {
            // @ts-ignore
            stripeMock.customers.create.mockResolvedValue(createdCustomer);

            const result = await service.customer.create(createdCustomer);
            expect(result.id).toBe('cus_test');
            expect(stripeMock.customers.create).toHaveBeenCalledWith(createdCustomer);
        });

        it('should throw an error when the email parameter is not valid', async () => {
            // @ts-ignore
            stripeMock.customers.create.mockRejectedValue(new BadRequestException());

            await expect(service.customer.create(createdCustomer)).rejects.toThrow(BadRequestException);
            expect(stripeMock.customers.create).toHaveBeenCalledWith(createdCustomer);

        });
    });

    describe('CustomerUpdate', () => {
        it('should update a customer', async () => {
            const updatedCustomer = { id: 'cus_test', name: 'Updated Customer' } as Stripe.CustomerUpdateParams;
            // @ts-ignore
            stripeMock.customers.update.mockResolvedValue(updatedCustomer);

            const result = await service.customer.update('cus_test', updatedCustomer);
            expect(result.name).toBe('Updated Customer');
            expect(stripeMock.customers.update).toHaveBeenCalledWith('cus_test', updatedCustomer);
        });

        it('should throw an error when the customer id is not provided', async () => {
            // @ts-ignore
            stripeMock.customers.update.mockRejectedValue(new BadRequestException());
            await expect(service.customer.update('', {})).rejects.toThrow(BadRequestException);
        });

    });

    describe('CustomerRetrieve', () => {
        it('should retrieve a customer', async () => {
            const retrieveCustomer= {...createdCustomer};
            // @ts-ignore
            stripeMock.customers.retrieve.mockReturnValue(retrieveCustomer);
            const result = await service.customer.retrieve('cus_test');
            expect(result.id).toBe('cus_test');
            expect(stripeMock.customers.retrieve).toHaveBeenCalledWith('cus_test', {});
        });

        it('should throw an error when the customer id is not provided', async () => {
            await expect(service.customer.retrieve('')).rejects.toThrow(BadRequestException);
        });
    });

    describe('CustomerList', () => {
        it('should list customers', async () => {
            const customerList = {
                'object': 'list',
                'has_more': false,
                data: [createdCustomer]
            };
            // @ts-ignore
            stripeMock.customers.list.mockReturnValue(customerList);
            const result = await service.customer.list({});
            expect(result.data[0].id).toBe('cus_test');
            expect(stripeMock.customers.list).toHaveBeenCalledWith({});
        });
    });

    describe('CustomerDelete', () => {
        it('Should delete a customer', async () => {
            const deletedCustomer = {id: 'cus_test', deleted: true};
            // @ts-ignore
            stripeMock.customers.del.mockResolvedValue(deletedCustomer);
            const result = await service.customer.delete('cus_test');
            expect(result.id).toBe('cus_test');
            expect(stripeMock.customers.del).toHaveBeenCalledWith('cus_test');
        });

        it('should throw an error when the customer id is not provided', async () => {
            await expect(service.customer.delete('')).rejects.toThrow(BadRequestException);
        });
    });

    describe('CustomerSearch', () => {
        it('should throw when query is empty', async () => {
            await expect(service.customer.search({})).rejects.toThrow(BadRequestException);
        });

        it('should search for customers', async () => {
            const searchResult = {
                'object': 'list',
                'has_more': false,
                data: [createdCustomer]
            };
            // @ts-ignore
            stripeMock.customers.search.mockResolvedValue(searchResult);
            const result = await service.customer.search({name: customerName});
            const queryStr = convertObjectToString({name: customerName});
            expect(result.data[0].name).toBe(customerName);
            expect(stripeMock.customers.search).toHaveBeenCalledWith({query: queryStr});
        });
    });

    describe('Connect stripeAccount', () => {
        it('should pass stripeAccount on create when provided per request', async () => {
            // @ts-ignore
            stripeMock.customers.create.mockResolvedValue(createdCustomer);

            await service.customer.create(createdCustomer, { stripeAccount: 'acct_explicit' });
            expect(stripeMock.customers.create).toHaveBeenCalledWith(createdCustomer, {
                stripeAccount: 'acct_explicit',
            });
        });

        it('should apply module connectAccountId by default', async () => {
            const module: TestingModule = await Test.createTestingModule({
                providers: [
                    ...TestModuleMetaData.providers.filter(
                        (p) => !(typeof p === 'object' && 'provide' in p && p.provide === ConfigService),
                    ),
                    {
                        provide: ConfigService,
                        useFactory: () =>
                            new ConfigService({
                                secret: 'test-key',
                                connectAccountId: 'acct_module',
                            }),
                    },
                ],
            }).compile();

            const connectService = module.get<StripeService>(StripeService);
            // @ts-ignore
            stripeMock.customers.create.mockResolvedValue(createdCustomer);

            await connectService.customer.create(createdCustomer);
            expect(stripeMock.customers.create).toHaveBeenCalledWith(createdCustomer, {
                stripeAccount: 'acct_module',
            });
        });
    });
});
