import {graphqlClient} from '@/api/graphql/client';
import {COINS_QUERY} from '@/api/graphql/queries/coins';
import {CoinsQuery} from '@/types/generated/graphql';

export const coinsService = {
	getCoins() {
		return graphqlClient.request<CoinsQuery>(COINS_QUERY);
	},
};
