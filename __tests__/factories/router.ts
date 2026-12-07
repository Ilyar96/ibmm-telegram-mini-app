import type {useRouter} from 'next/navigation';

export const createRouterResult = (
	overrides: Partial<ReturnType<typeof useRouter>> = {},
): ReturnType<typeof useRouter> => ({
	back: jest.fn(),
	forward: jest.fn(),
	refresh: jest.fn(),
	push: jest.fn(),
	replace: jest.fn(),
	prefetch: jest.fn(),
	bfcacheId: 'test',
	...overrides,
});
