import {act, renderHook, waitFor} from '@testing-library/react';
import {toast} from 'react-toastify';
import {calculatorService} from '@/services/calculator/calculator.service';
import type {CalculationInput} from '@/types/generated/graphql';
import {useCalculations, useCalculator} from './useCalculator';
import {createQueryWrapper} from '__tests__/utils/queryWrapper';

jest.mock('@/services/calculator/calculator.service', () => ({
	calculatorService: {
		getMiners: jest.fn(),
		setMiner: jest.fn(),
		clearMiners: jest.fn(),
		calculate: jest.fn(),
	},
}));

jest.mock('react-toastify', () => ({
	toast: {error: jest.fn()},
}));

const mockedCalculatorService = jest.mocked(calculatorService);

describe('useCalculator', () => {
	it('runs calculator mutations and invalidates the selection query', async () => {
		mockedCalculatorService.getMiners.mockResolvedValue({calculatorMiners: []});
		mockedCalculatorService.setMiner.mockResolvedValue({});
		mockedCalculatorService.clearMiners.mockResolvedValue({});
		const {queryClient, wrapper} = createQueryWrapper();
		const invalidateQueries = jest.spyOn(queryClient, 'invalidateQueries');
		const {result} = renderHook(() => useCalculator(), {wrapper});

		await waitFor(() => expect(result.current.minersQuery.data).toBeDefined());
		await act(async () => {
			await result.current.setMiner.mutateAsync({minerId: 'miner-1', quantity: 4});
		});

		expect(mockedCalculatorService.setMiner).toHaveBeenCalledWith('miner-1', 4);
		expect(invalidateQueries).toHaveBeenCalledWith({
			queryKey: ['calculatorMiners'],
		});
		await act(async () => {
			await result.current.clearMiners.mutateAsync();
		});
		expect(mockedCalculatorService.clearMiners).toHaveBeenCalledTimes(1);
	});

	it('reports mutation errors to the user', async () => {
		mockedCalculatorService.setMiner.mockRejectedValue(new Error('failed'));
		const {wrapper} = createQueryWrapper();
		const {result} = renderHook(() => useCalculator(), {wrapper});

		await act(async () => {
			await expect(
				result.current.setMiner.mutateAsync({minerId: 'miner-1', quantity: 4}),
			).rejects.toThrow('failed');
		});

		expect(toast.error).toHaveBeenCalledWith(
			'Не удалось обновить выбор устройств калькулятора',
		);
	});
});

describe('useCalculations', () => {
	it('runs a separate calculation query for every input', async () => {
		const inputs: CalculationInput[] = [
			{minerId: 'miner-1', count: 2},
			{minerId: 'miner-2', count: 3},
		];
		mockedCalculatorService.calculate.mockImplementation(async input => ({
			income: input.count ?? 0,
			electricityCost: 0,
			profit: input.count ?? 0,
			minerId: String(input.minerId),
			count: input.count ?? 1,
			days: 1,
			rublePrice: 90,
			dataUpdatedAt: '2025-01-01T00:00:00.000Z',
			stale: false,
			dailyCoinProfit: {single: null, ltc: null, doge: null},
		}));
		const {wrapper} = createQueryWrapper();
		const {result} = renderHook(() => useCalculations(inputs), {wrapper});

		await waitFor(() =>
			expect(result.current.every(query => query.isSuccess)).toBe(true),
		);
		expect(mockedCalculatorService.calculate).toHaveBeenCalledTimes(2);
		expect(result.current.map(query => query.data?.minerId)).toEqual([
			'miner-1',
			'miner-2',
		]);
	});
});
