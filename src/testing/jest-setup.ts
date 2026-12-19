import { createStripeSdkMockModule } from './stripe-sdk.mock';

jest.mock('stripe', () => createStripeSdkMockModule());