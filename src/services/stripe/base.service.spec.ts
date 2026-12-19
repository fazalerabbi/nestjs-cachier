import { ConfigService } from '../config.service';
import { BaseService, ConnectRequestScope } from './base.service';
import { CashierRequestOptions } from '../../interfaces/cashier-request-options.interface';
import { STRIPE_CLIENT } from '../../tokens/stripe-client.token';
import { stripeSdkMock } from '../../testing/stripe-sdk.mock';
import Stripe from 'stripe';

class TestBaseService extends BaseService {
    public resolve(requestOptions?: CashierRequestOptions, scope: ConnectRequestScope = 'connect') {
        return this.resolveRequestOptions(requestOptions, scope);
    }
}

describe('BaseService.resolveRequestOptions', () => {
    const service = new TestBaseService(
        new ConfigService({ secret: 'sk', connectAccountId: 'acct_default' }),
        stripeSdkMock as unknown as Stripe,
    );
    const serviceNoConnect = new TestBaseService(
        new ConfigService({ secret: 'sk' }),
        stripeSdkMock as unknown as Stripe,
    );
    const serviceEmptyConnect = new TestBaseService(
        new ConfigService({ secret: 'sk', connectAccountId: '' }),
        stripeSdkMock as unknown as Stripe,
    );

    it('covers connect, platform, and merge branches', () => {
        expect(serviceNoConnect.resolve(undefined)).toBeUndefined();
        expect(service.resolve(undefined)).toEqual({ stripeAccount: 'acct_default' });
        expect(service.resolve(undefined, 'connect')).toEqual({ stripeAccount: 'acct_default' });
        expect(service.resolve(undefined, 'platform')).toBeUndefined();
        expect(service.resolve({ idempotencyKey: 'idem-1' })).toEqual({
            idempotencyKey: 'idem-1',
            stripeAccount: 'acct_default',
        });
        expect(service.resolve({ stripeAccount: 'acct_explicit' })).toEqual({ stripeAccount: 'acct_explicit' });
        expect(service.resolve({ stripeAccount: undefined })).toEqual({ stripeAccount: 'acct_default' });
        expect(service.resolve({ stripeAccount: '' })).toEqual({ stripeAccount: '' });
        expect(service.resolve({}, 'platform')).toEqual({});
        expect(service.resolve({ idempotencyKey: 'plat' }, 'platform')).toEqual({ idempotencyKey: 'plat' });
        expect(serviceNoConnect.resolve({})).toEqual({});
        expect(serviceNoConnect.resolve({ idempotencyKey: 'no-connect' })).toEqual({ idempotencyKey: 'no-connect' });
        expect(serviceEmptyConnect.resolve(undefined)).toBeUndefined();
        expect(service.resolve(null as unknown as CashierRequestOptions)).toEqual({ stripeAccount: 'acct_default' });
    });
});