import {
	useIsMutating,
	useMutation,
	useQueries,
	useQuery,
	useQueryClient,
} from '@tanstack/react-query';
import {toast} from 'react-toastify';
import {calculatorService} from '@/services/calculator/calculator.service';
import {CalculationInput} from '@/types/generated/graphql';

const selectionKey = ['calculatorMiners'];
const mutationKey = ['calculatorMiners', 'update'];

export function useCalculator() {
	const queryClient = useQueryClient();
	const minersQuery = useQuery({
		queryKey: selectionKey,
		queryFn: calculatorService.getMiners,
	});
	const options = {
		mutationKey,
		scope: {id: 'calculator-selection'},
		onSettled: () => queryClient.invalidateQueries({queryKey: selectionKey}),
		onError: () =>
			toast.error('Не удалось обновить выбор устройств калькулятора'),
	};
	const setMiner = useMutation({
		...options,
		mutationFn: ({minerId, quantity}: {minerId: string; quantity: number}) =>
			calculatorService.setMiner(minerId, quantity),
	});
	const clearMiners = useMutation({
		...options,
		mutationFn: calculatorService.clearMiners,
	});
	const isUpdating = useIsMutating({mutationKey}) > 0;

	return {minersQuery, setMiner, clearMiners, isUpdating};
}

export function useCalculations(inputs: CalculationInput[]) {
	return useQueries({
		queries: inputs.map(input => ({
			queryKey: ['calculate', input],
			queryFn: () => calculatorService.calculate(input),
		})),
	});
}
