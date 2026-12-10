import {useCoins} from '@/hooks/useCoins';

type CoinsOverrides = {
	data?: {
		coins?: {
			rublePrice?: number;
			stale?: boolean;
		};
	};
	isError?: boolean;
	isLoading?: boolean;
	isSuccess?: boolean;
};

export const createCoinsResult = (overrides: CoinsOverrides = {}) => {
	const {isError = false, isLoading = false, isSuccess = true} = overrides;
	const data = Object.prototype.hasOwnProperty.call(overrides, 'data')
		? overrides.data
		: {
				coins: {
					rublePrice: 90,
					stale: false,
				},
			};

	return {
		data,
		isError,
		isLoading,
		isSuccess,
	} as unknown as ReturnType<typeof useCoins>;
};
