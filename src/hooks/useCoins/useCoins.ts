import {coinsService} from '@/services/coins/coins.service';
import {CoinsMap} from '@/types/coins';
import {useQuery} from '@tanstack/react-query';
import {useMemo} from 'react';

export function useCoins() {
	const query = useQuery({
		queryKey: ['coins'],
		queryFn: () => coinsService.getCoins(),
	});

	const coinsData = useMemo(() => {
		if (!query.data) {
			return undefined;
		}

		return query?.data?.coins?.coins.reduce<CoinsMap>((coins, coin) => {
			coins[coin.coin] = coin;
			return coins;
		}, {});
	}, [query.data]);

	return {...query, coinsData};
}
