import {infiniteQueryOptions} from '@tanstack/react-query';
import {MINERS_PER_PAGE} from '@/const';
import {minersService} from '@/services/miners/miners.service';
import {MinersInput} from '@/types/generated/graphql';

type MinersParams = Omit<MinersInput, 'skip' | 'take'>;

export const minersInfiniteQueryOptions = (params: MinersParams) =>
	infiniteQueryOptions({
		queryKey: ['miners', 'infinite', params],
		initialPageParam: 0,
		staleTime: 30_000,
		queryFn: ({pageParam}) =>
			minersService.getMiners({
				...params,
				skip: pageParam,
				take: MINERS_PER_PAGE,
			}),
		getNextPageParam: (lastPage, allPages) => {
			const loadedCount = allPages.reduce(
				(total, page) => total + (page?.miners?.miners?.length ?? 0),
				0,
			);

			return loadedCount < (lastPage?.miners?.totalCount ?? 0)
				? loadedCount
				: undefined;
		},
	});
