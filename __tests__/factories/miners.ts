import {useMiners} from '@/hooks/useMiners';
import {mockMiners} from '../fixtures/miners';
import {Miner} from '@/types/miner';

type MinersOverrides = {
	mockMiners?: Miner[];
	isError?: boolean;
	isLoading?: boolean;
	isSuccess?: boolean;
};

export const createMinersResult = (overrides: MinersOverrides = {}) =>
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
