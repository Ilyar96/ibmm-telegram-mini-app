import {act, renderHook, waitFor} from '@testing-library/react';
import {MINERS_PER_PAGE} from '@/const';
import {minersService} from '@/services/miners/miners.service';
import type {MinersInput, MinersQuery} from '@/types/generated/graphql';
import {mockMiners} from '__tests__/fixtures/miners';
import {useMiners} from './useMiners';
import {createQueryWrapper} from '__tests__/utils/queryWrapper';

jest.mock('@/services/miners/miners.service', () => ({
	minersService: {getMiners: jest.fn()},
}));

const mockedGetMiners = jest.mocked(minersService.getMiners);

type MinerData = NonNullable<MinersQuery['miners']>['miners'];

const createMinersData = (miners: MinerData, totalCount: number): MinersQuery => ({
	miners: {
		catalog: 'test',
		dataUpdatedAt: '2025-01-01T00:00:00.000Z',
		manufacturers: ['Bitmain'],
		rublePrice: 90,
		stale: false,
		totalCount,
		miners,
	},
});

describe('useMiners', () => {
	it('loads a single miners result with the provided filters', async () => {
		const params: MinersInput = {search: 'L7', take: 5};
		const response = createMinersData([mockMiners[1]], 1);
		mockedGetMiners.mockResolvedValue(response);
		const {wrapper} = createQueryWrapper();
		const {result} = renderHook(() => useMiners(params), {wrapper});

		await waitFor(() => expect(result.current.data).toEqual(response));
		expect(mockedGetMiners).toHaveBeenCalledWith(params);
	});

	it('loads more pages using the accumulated result count as skip', async () => {
		const firstPage = createMinersData(
			Array.from({length: MINERS_PER_PAGE}, () => mockMiners[0]),
			MINERS_PER_PAGE + 1,
		);
		const secondPage = createMinersData([mockMiners[1]], MINERS_PER_PAGE + 1);
		mockedGetMiners
			.mockResolvedValueOnce(firstPage)
			.mockResolvedValueOnce(secondPage);
		const {wrapper} = createQueryWrapper();
		const {result} = renderHook(
			() => useMiners({manufacturer: 'Bitmain'}, true),
			{wrapper},
		);

		await waitFor(() => expect(result.current.data?.pages).toHaveLength(1));
		expect(result.current.hasNextPage).toBe(true);
		await act(async () => {
			await result.current.fetchNextPage();
		});

		await waitFor(() => expect(result.current.data?.pages).toHaveLength(2));
		expect(mockedGetMiners).toHaveBeenNthCalledWith(2, {
			manufacturer: 'Bitmain',
			skip: MINERS_PER_PAGE,
			take: MINERS_PER_PAGE,
		});
		expect(result.current.hasNextPage).toBe(false);
	});
});
