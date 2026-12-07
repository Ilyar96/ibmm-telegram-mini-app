import {renderHook, waitFor} from '@testing-library/react';
import {coinsService} from '@/services/coins/coins.service';
import type {CoinsQuery} from '@/types/generated/graphql';
import {useCoins} from './useCoins';
import {createQueryWrapper} from '__tests__/utils/queryWrapper';

jest.mock('@/services/coins/coins.service', () => ({
	coinsService: {getCoins: jest.fn()},
}));

const mockedGetCoins = jest.mocked(coinsService.getCoins);

describe('useCoins', () => {
	it('indexes loaded coins by their symbol', async () => {
		const bitcoin: NonNullable<CoinsQuery['coins']>['coins'][number] = {
			algorithm: 'SHA-256',
			coin: 'BTC',
			difficulty: 1,
			id: 'bitcoin',
			name: 'Bitcoin',
			network_hashrate: 1,
			price: 1,
			reward: 1,
			reward_block: 1,
			reward_unit: 'BTC',
			type: 'coin',
			updated: 1,
			volume: 1,
		};
		mockedGetCoins.mockResolvedValue({
			coins: {
				dataUpdatedAt: '2025-01-01T00:00:00.000Z',
				rublePrice: 90,
				stale: false,
				coins: [bitcoin],
			},
		});
		const {wrapper} = createQueryWrapper();
		const {result} = renderHook(() => useCoins(), {wrapper});

		await waitFor(() => expect(result.current.coinsData?.BTC).toEqual(bitcoin));
		expect(result.current.coinsData).toEqual({BTC: bitcoin});
		expect(mockedGetCoins).toHaveBeenCalledTimes(1);
	});

	it('leaves coinsData undefined until the query has data', () => {
		const {wrapper} = createQueryWrapper();
		const {result} = renderHook(() => useCoins(), {wrapper});

		expect(result.current.coinsData).toBeUndefined();
	});
});
