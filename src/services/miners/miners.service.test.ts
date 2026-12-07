import {QueryClient} from '@tanstack/react-query';
import {graphqlClient} from '@/api/graphql/client';
import {MINERS_QUERY} from '@/api/graphql/queries/miners';
import {MINERS_PER_PAGE} from '@/const';
import {mockMiners} from '__tests__/fixtures/miners';
import type {MinersQuery} from '@/types/generated/graphql';
import {minersService} from './miners.service';
import {minersInfiniteQueryOptions} from './miners-query';

jest.mock('@/api/graphql/client', () => ({
	graphqlClient: {request: jest.fn()},
}));

describe('minersService', () => {
	it('passes the supplied filters and pagination to the miners query', () => {
		const input = {manufacturer: 'Bitmain', skip: 12, take: 12};

		minersService.getMiners(input);

		expect(graphqlClient.request).toHaveBeenCalledWith(MINERS_QUERY, {input});
	});
});

describe('minersInfiniteQueryOptions', () => {
	it('requests pages with the configured page size and advances by loaded count', () => {
		const options = minersInfiniteQueryOptions({manufacturer: 'Bitmain'});
		const page: MinersQuery = {
			miners: {
				catalog: '',
				dataUpdatedAt: '',
				manufacturers: [],
				rublePrice: 1,
				stale: false,
				totalCount: 5,
				miners: mockMiners,
			},
		};

		expect(options.queryKey).toEqual([
			'miners',
			'infinite',
			{manufacturer: 'Bitmain'},
		]);
		options.queryFn?.({
			client: new QueryClient(),
			queryKey: options.queryKey,
			signal: new AbortController().signal,
			pageParam: 24,
			direction: 'forward',
			meta: undefined,
		});
		expect(graphqlClient.request).toHaveBeenCalledWith(MINERS_QUERY, {
			input: {
				manufacturer: 'Bitmain',
				skip: 24,
				take: MINERS_PER_PAGE,
			},
		});
		expect(options.getNextPageParam(page, [page, page], 0, [0, 1])).toBe(4);
		const finalPage: MinersQuery = {
			miners: {
				catalog: '',
				dataUpdatedAt: '',
				manufacturers: [],
				rublePrice: 1,
				stale: false,
				totalCount: 4,
				miners: mockMiners,
			},
		};
		expect(
			options.getNextPageParam(finalPage, [finalPage, finalPage], 0, [0, 1]),
		).toBeUndefined();
	});
});
