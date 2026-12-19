import { ConfigService } from './config.service';
import { NestjsCashierModuleOptions } from '../interfaces/config-options.interface';

describe('ConfigService', () => {
    let service: ConfigService;
    const options: NestjsCashierModuleOptions = {
        secret: 'sk_secret',
        key: 'pk_public',
        webhookSecret: 'whsec_test',
        connectAccountId: 'acct_test',
        defaultCurrency: 'usd',
        apiVersion: '2024-06-20',
    };

    beforeEach(() => {
        service = new ConfigService(options);
    });

    it('should return the stripe Secret key', () => {
        expect(service.secret).toBe('sk_secret');
    });

    it('should return the stripe publishable key', () => {
        expect(service.key).toBe('pk_public');
    });

    it('should expose Connect and webhook configuration', () => {
        expect(service.webhookSecret).toBe('whsec_test');
        expect(service.connectAccountId).toBe('acct_test');
        expect(service.defaultCurrency).toBe('usd');
        expect(service.apiVersion).toBe('2024-06-20');
    });

    it('should default apiVersion when omitted', () => {
        const minimal = new ConfigService({ secret: 'sk' });
        expect(minimal.apiVersion).toBe('2024-06-20');
    });
});
