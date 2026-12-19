describe('public barrel exports', () => {
    it('loads package entrypoints without error', () => {
        expect(() => {
            require('./index');
            require('./billable');
            require('./checkout');
            require('./connect');
            const connect = require('./connect');
            expect(connect.buildPaymentIntentDestinationCharge).toBeDefined();
            expect(connect.mergeConnectChargeParams).toBeDefined();
            require('./invoices');
            require('./subscription');
            require('./tax');
            require('./webhooks');
            require('./billable/constants/billable-columns');
            require('./webhooks/constants/default-event-patterns');
        }).not.toThrow();
    });
});