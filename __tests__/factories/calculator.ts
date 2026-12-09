import {useCalculator} from '@/hooks/useCalculator';
import {CalculatorItem} from '@/types/calc';

type CalculatorOverrides = {
	clearMutate?: jest.Mock;
	setMiner?: jest.Mock;
	isUpdating?: boolean;
	calculatorMiners?: CalculatorItem[];
	minersQuery?: {
		isLoading?: boolean;
		isError?: boolean;
	};
};

export const createCalculatorResult = ({
	clearMutate = jest.fn(),
	setMiner = jest.fn(),
	isUpdating = false,
	calculatorMiners = [],
	minersQuery = {},
}: CalculatorOverrides = {}) =>
	({
		minersQuery: {
			data: {
				calculatorMiners,
			},
			isLoading: false,
			isError: false,
			...minersQuery,
		},
		clearMiners: {
			mutate: clearMutate,
		},
		setMiner: {
			mutate: setMiner,
		},
		isUpdating,
	}) as unknown as ReturnType<typeof useCalculator>;
