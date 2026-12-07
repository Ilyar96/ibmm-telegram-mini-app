import {graphqlClient} from '@/api/graphql/client';
import {CALCULATE_QUERY, CALCULATOR_MINERS_QUERY} from '@/api/graphql/queries/calculator';
import {CLEAR_CALCULATOR_MINERS_MUTATION, SET_CALCULATOR_MINER_MUTATION} from '@/api/graphql/mutations/calculator';
import {Miner} from '@/types/miner';

export interface CalculatorItem {
	miner: Miner;
	quantity: number;
}

export interface CalculationInput {
	minerId: string;
	count: number;
	days: number;
	electricityPrice: number;
	commissionPercent: number;
}

export interface Calculation {
	income: number;
	electricityCost: number;
	profit: number;
	minerId: string;
	count: number;
	days: number;
	rublePrice: number;
	dataUpdatedAt: string;
	stale: boolean;
	dailyCoinProfit: {single: number | null; ltc: number | null; doge: number | null};
}

export const calculatorService = {
	getMiners() {
		return graphqlClient.request<{calculatorMiners: CalculatorItem[]}>(CALCULATOR_MINERS_QUERY);
	},
	setMiner(minerId: string, quantity: number) {
		return graphqlClient.request(SET_CALCULATOR_MINER_MUTATION, {minerId, quantity});
	},
	clearMiners() {
		return graphqlClient.request(CLEAR_CALCULATOR_MINERS_MUTATION);
	},
	async calculate(input: CalculationInput) {
		const result = await graphqlClient.request<{calculate: Calculation | null}>(CALCULATE_QUERY, {input});
		if (!result.calculate) {
			throw new Error('Не удалось получить результат расчёта');
		}
		return result.calculate;
	},
};
