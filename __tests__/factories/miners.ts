import {InfiniteQueryObserver, QueryClient, type InfiniteData} from '@tanstack/react-query';
import type {MinersQuery} from '@/types/generated/graphql';
import type {Miner} from '@/types/miner';
import {mockMiners} from '../fixtures/miners';
import {createQueryResult, setQueryState, type QueryOverrides} from './query';

type MinersOverrides = QueryOverrides<MinersQuery> & {
	mockMiners?: Miner[];
};

const createMinersData = (miners: Miner[]): MinersQuery => ({
	miners: {
		catalog: 'test',
		dataUpdatedAt: '2025-01-01T00:00:00.000Z',
		manufacturers: [...new Set(miners.map(miner => miner.manufacturer))],
		rublePrice: 90,
		stale: false,
		totalCount: miners.length,
		miners,
	},
});

export const createMinersResult = (overrides: MinersOverrides = {}) => {
	const data = 'data' in overrides
		? overrides.data
		: overrides.isLoading || overrides.isError
			? undefined
			: createMinersData(overrides.mockMiners ?? mockMiners);
	return createQueryResult({...overrides, data});
};

type InfiniteMinersOverrides = QueryOverrides<InfiniteData<MinersQuery>> & {
	mockMiners?: Miner[];
	isFetching?: boolean;
	isFetchingNextPage?: boolean;
	isFetchNextPageError?: boolean;
	hasNextPage?: boolean;
	fetchNextPage?: ReturnType<InfiniteQueryObserver<MinersQuery>['getCurrentResult']>['fetchNextPage'];
	refetch?: ReturnType<InfiniteQueryObserver<MinersQuery>['getCurrentResult']>['refetch'];
};

export const createInfiniteMinersResult = (overrides: InfiniteMinersOverrides = {}) => {
	const observer = new InfiniteQueryObserver<MinersQuery>(new QueryClient(), {
		queryKey: ['test'],
		enabled: false,
		initialPageParam: 0,
		getNextPageParam: () => overrides.hasNextPage ? 1 : undefined,
	});
	const data = 'data' in overrides
		? overrides.data
		: overrides.isLoading || overrides.isError && !overrides.isFetchNextPageError
			? undefined
			: {pages: [createMinersData(overrides.mockMiners ?? mockMiners)], pageParams: [0]};
	setQueryState(observer, {
		...overrides,
		data,
		isError: overrides.isError || overrides.isFetchNextPageError,
		isLoading: overrides.isLoading || overrides.isFetching || overrides.isFetchingNextPage,
	}, {
		fetchMeta: overrides.isFetchingNextPage || overrides.isFetchNextPageError
			? {fetchMore: {direction: 'forward'}}
			: null,
	});
	const result = observer.getCurrentResult();
	return {
		...result,
		fetchNextPage: overrides.fetchNextPage ?? result.fetchNextPage,
		refetch: overrides.refetch ?? result.refetch,
	};
};
