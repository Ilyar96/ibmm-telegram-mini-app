import type {useCoins} from '@/hooks/useCoins/useCoins';
import type {CoinsQuery} from '@/types/generated/graphql';
import {createQueryResult, type QueryOverrides} from './query';

const defaultData: CoinsQuery = {
	coins: {
		dataUpdatedAt: '2025-01-01T00:00:00.000Z',
		rublePrice: 90,
		stale: false,
		coins: [],
	},
};

export const createCoinsResult = (
	overrides: QueryOverrides<CoinsQuery> = {},
): ReturnType<typeof useCoins> => {
	const data =
		'data' in overrides
			? overrides.data
			: overrides.isLoading || overrides.isError
				? undefined
				: defaultData;
	const query = createQueryResult({...overrides, data});
	const coinsData = data?.coins?.coins.reduce<
		NonNullable<ReturnType<typeof useCoins>['coinsData']>
	>((coins, coin) => {
		coins[coin.coin] = coin;
		return coins;
	}, {});
	return {...query, coinsData};
};
