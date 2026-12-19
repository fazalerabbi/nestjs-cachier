const base = require('./jest.config');

module.exports = {
    ...base,
    setupFilesAfterEnv: [],
    coverageThreshold: undefined,
    testRegex: '.*\\.integration\\.spec\\.ts$',
    testPathIgnorePatterns: [],
    testTimeout: 15000,
};