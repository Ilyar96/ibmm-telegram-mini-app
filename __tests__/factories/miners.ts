import {useMiners} from '@/hooks/useMiners';
import {mockMiners} from '../fixtures/miners';

export const createMinersResult = (overrides = {}) =>
	({
		data: {
			miners: {
				miners: mockMiners,
			},
		},
		isError: false,
		isLoading: false,
		isSuccess: true,
		...overrides,
	}) as unknown as ReturnType<typeof useMiners>;
