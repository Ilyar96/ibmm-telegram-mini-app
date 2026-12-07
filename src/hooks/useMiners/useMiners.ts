import {
	UseInfiniteQueryResult,
	InfiniteData,
	UseQueryResult,
	useInfiniteQuery,
	useQuery,
} from '@tanstack/react-query';
import {minersService} from '@/services/miners/miners.service';
import {minersInfiniteQueryOptions} from '@/services/miners/miners-query';
import {MinersInput, MinersQuery} from '@/types/generated/graphql';

type MinersParams = Omit<MinersInput, 'skip' | 'take'>;

export function useMiners(
	params: MinersParams,
	infinite: true,
): UseInfiniteQueryResult<InfiniteData<MinersQuery>>;
export function useMiners(
	params: MinersInput,
	infinite?: false,
): UseQueryResult<MinersQuery>;
export function useMiners(
	params: MinersInput,
	infinite: boolean,
):
	| UseInfiniteQueryResult<InfiniteData<MinersQuery>>
	| UseQueryResult<MinersQuery>;
export function useMiners(params: MinersInput, infinite = false) {
	const infiniteQuery = useInfiniteQuery({
		...minersInfiniteQueryOptions(params),
		enabled: infinite,
	});

	const single = useQuery({
		queryKey: ['miners', 'single', params],
		enabled: !infinite,
		queryFn: () => minersService.getMiners(params),
	});

	return infinite ? infiniteQuery : single;
}
