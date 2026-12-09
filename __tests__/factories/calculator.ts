import {useCalculator} from '@/hooks/useCalculator';

type CalculatorOverrides = {
	clearMutate?: jest.Mock;
	isUpdating?: boolean;
};

export const createCalculatorResult = ({
	clearMutate = jest.fn(),
	isUpdating = false,
}: CalculatorOverrides = {}) =>
	({
		clearMiners: {
			mutate: clearMutate,
		},
		isUpdating,
	}) as unknown as ReturnType<typeof useCalculator>;
