import type {useCalculator} from '@/hooks/useCalculator/useCalculator';
import type {CalculatorItem} from '@/types/calc';
import {
	createMutationResult,
	createQueryResult,
	type QueryOverrides,
} from './query';

type CalculatorResult = ReturnType<typeof useCalculator>;
type CalculatorData = NonNullable<CalculatorResult['minersQuery']['data']>;

type CalculatorOverrides = {
	clearMutate?: CalculatorResult['clearMiners']['mutate'];
	setMiner?: CalculatorResult['setMiner']['mutate'];
	isUpdating?: boolean;
	calculatorMiners?: CalculatorItem[];
	minersQuery?: Omit<QueryOverrides<CalculatorData>, 'data'>;
};

export const createCalculatorResult = ({
	clearMutate,
	setMiner,
	isUpdating = false,
	calculatorMiners = [],
	minersQuery = {},
}: CalculatorOverrides = {}): CalculatorResult => ({
	minersQuery: createQueryResult({
		data:
			minersQuery.isLoading || minersQuery.isError
				? undefined
				: {calculatorMiners},
		...minersQuery,
	}),
	clearMiners: createMutationResult(clearMutate),
	setMiner: createMutationResult(setMiner),
	isUpdating,
});
