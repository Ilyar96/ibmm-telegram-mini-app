import {
	MutationObserver,
	QueryClient,
	QueryObserver,
	type QueryState,
} from '@tanstack/react-query';

export type QueryOverrides<T> = {
	data?: T;
	isError?: boolean;
	isLoading?: boolean;
};

export const setQueryState = <T>(
	observer: {
		getCurrentQuery: () => {setState: (state: Partial<QueryState<T, Error>>) => void};
		updateResult: () => void;
	},
	{data, isError = false, isLoading = false}: QueryOverrides<T>,
	state: Partial<QueryState<T, Error>> = {},
) => {
	observer.getCurrentQuery().setState({
		data,
		dataUpdateCount: data === undefined ? 0 : 1,
		dataUpdatedAt: data === undefined ? 0 : Date.now(),
		status: isError ? 'error' : data === undefined ? 'pending' : 'success',
		error: isError ? new Error('Test query error') : null,
		errorUpdateCount: isError ? 1 : 0,
		errorUpdatedAt: isError ? Date.now() : 0,
		fetchStatus: isLoading ? 'fetching' : 'idle',
		...state,
	});
	observer.updateResult();
};

export const createQueryResult = <T>(overrides: QueryOverrides<T>) => {
	const observer = new QueryObserver<T>(new QueryClient(), {
		queryKey: ['test'],
		enabled: false,
	});
	setQueryState(observer, overrides);
	return observer.getCurrentResult();
};

export const createMutationResult = <TData, TVariables>(
	mutate: (variables: TVariables) => void = jest.fn(),
) => {
	const observer = new MutationObserver<TData, Error, TVariables>(
		new QueryClient(),
		{},
	);
	return {
		...observer.getCurrentResult(),
		mutate,
		mutateAsync: observer.mutate,
	};
};
