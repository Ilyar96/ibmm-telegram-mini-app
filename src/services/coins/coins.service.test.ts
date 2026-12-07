import {graphqlClient} from '@/api/graphql/client';
import {COINS_QUERY} from '@/api/graphql/queries/coins';
import {coinsService} from './coins.service';

jest.mock('@/api/graphql/client', () => ({
	graphqlClient: {request: jest.fn()},
}));

describe('coinsService', () => {
	it('requests the coins query', () => {
		coinsService.getCoins();

		expect(graphqlClient.request).toHaveBeenCalledWith(COINS_QUERY);
	});
});
