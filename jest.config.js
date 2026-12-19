module.exports = {
    moduleFileExtensions: ['js', 'json', 'ts'],
    rootDir: '.',
    roots: ['<rootDir>/src'],
    testRegex: '.*\\.spec\\.ts$',
    transform: {
        '^.+\\.(t|j)s$': 'ts-jest',
    },
    collectCoverageFrom: [
        'src/**/*.(t|j)s',
        '!src/**/*.spec.ts',
        '!src/**/integration/**',
        '!src/**/testing/jest-setup.ts',
        '!src/**/testing/stripe-sdk.mock.ts',
        '!src/**/index.ts',
    ],
    coverageDirectory: 'coverage',
    coverageThreshold: {
        global: {
            branches: 100,
            functions: 100,
            lines: 100,
            statements: 100,
        },
    },
    testEnvironment: 'node',
    setupFilesAfterEnv: ['<rootDir>/src/testing/jest-setup.ts'],
    testPathIgnorePatterns: ['\\.integration\\.spec\\.ts$'],
};