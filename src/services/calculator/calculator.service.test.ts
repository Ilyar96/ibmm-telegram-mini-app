import {graphqlClient} from '@/api/graphql/client';
import {
	CALCULATE_QUERY,
	CALCULATOR_MINERS_QUERY,
} from '@/api/graphql/queries/calculator';
import {
	CLEAR_CALCULATOR_MINERS_MUTATION,
	SET_CALCULATOR_MINER_MUTATION,
} from '@/api/graphql/mutations/calculator';
import {calculatorService} from './calculator.service';

jest.mock('@/api/graphql/client', () => ({
	graphqlClient: {request: jest.fn()},
}));

const request = jest.mocked(graphqlClient.request);

describe('calculatorService', () => {
	beforeEach(() => request.mockReset());

	it('loads calculator miners', () => {
		calculatorService.getMiners();

		expect(request).toHaveBeenCalledWith(CALCULATOR_MINERS_QUERY);
	});

	it('sets and clears calculator miners', () => {
		calculatorService.setMiner('miner-1', 2);
		calculatorService.clearMiners();

		expect(request).toHaveBeenNthCalledWith(
			1,
			SET_CALCULATOR_MINER_MUTATION,
			{minerId: 'miner-1', quantity: 2},
		);
		expect(request).toHaveBeenNthCalledWith(
			2,
			CLEAR_CALCULATOR_MINERS_MUTATION,
		);
	});

	it('sends calculation input and returns the calculation result', async () => {
		const input = {minerId: 'miner-1', count: 2};
		const calculation = {
			income: 10,
			electricityCost: 2,
			profit: 8,
			minerId: 'miner-1',
			count: 2,
			days: 1,
			rublePrice: 100,
			dataUpdatedAt: '2025-01-01',
			stale: false,
			dailyCoinProfit: {single: 8, ltc: null, doge: null},
		};
		request.mockResolvedValueOnce({calculate: calculation});

		await expect(calculatorService.calculate(input)).resolves.toEqual(
			calculation,
		);
		expect(request).toHaveBeenCalledWith(CALCULATE_QUERY, {input});
	});

	it('throws when the calculation result is empty', async () => {
		request.mockResolvedValueOnce({calculate: null});

		await expect(
			calculatorService.calculate({minerId: 'miner-1'}),
		).rejects.toThrow('Не удалось получить результат расчёта');
	});
});
