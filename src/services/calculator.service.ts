import {graphqlClient} from '@/api/graphql/client';
import {
	CALCULATE_QUERY,
	CALCULATOR_MINERS_QUERY,
} from '@/api/graphql/queries/calculator';
import {
	CLEAR_CALCULATOR_MINERS_MUTATION,
	SET_CALCULATOR_MINER_MUTATION,
} from '@/api/graphql/mutations/calculator';
import {CalculateQuery, CalculationInput} from '@/types/generated/graphql';
import {CalculatorItem} from '@/types/calc';

export const calculatorService = {
	getMiners() {
		return graphqlClient.request<{calculatorMiners: CalculatorItem[]}>(
			CALCULATOR_MINERS_QUERY,
		);
	},
	setMiner(minerId: string, quantity: number) {
		return graphqlClient.request(SET_CALCULATOR_MINER_MUTATION, {
			minerId,
			quantity,
		});
	},
	clearMiners() {
		return graphqlClient.request(CLEAR_CALCULATOR_MINERS_MUTATION);
	},
	async calculate(input: CalculationInput) {
		const result = await graphqlClient.request<{
			calculate: CalculateQuery | null;
		}>(CALCULATE_QUERY, {input});
		if (!result.calculate) {
			throw new Error('Не удалось получить результат расчёта');
		}
		return result.calculate;
	},
};
