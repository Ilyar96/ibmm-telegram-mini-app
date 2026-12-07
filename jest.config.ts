import type {Config} from 'jest';
import nextJest from 'next/jest.js';

const createJestConfig = nextJest({
	dir: './',
});

const config: Config = {
	testEnvironment: 'jsdom',

	setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],

	testMatch: ['**/?(*.)+(spec|test).?([mc])[jt]s?(x)'],

	moduleNameMapper: {
		'^@/hooks/(useCart|useCalculator|useCoins|useMiners|useTelegramUser)$':
			'<rootDir>/src/hooks/$1/$1.ts',
		'^@/(.*)$': '<rootDir>/src/$1',
		'^.+\\.(svg)$': '<rootDir>/__tests__/__mocks__/svgMock.tsx',
	},

	testPathIgnorePatterns: [
		'<rootDir>/node_modules/',
		'<rootDir>/.next/',
		'<rootDir>/e2e/',
	],

	clearMocks: true,
};

export default createJestConfig(config);
