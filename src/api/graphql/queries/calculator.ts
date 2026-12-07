import {gql} from 'graphql-request';

export const CALCULATOR_MINERS_QUERY = gql`
	query CalculatorMiners {
		calculatorMiners {
			quantity
			miner {
				id name manufacturer link powerConsumption coolingType
				formattedPrice price priceUnit miningCoin modelHashrate
				formattedModelHashrate modelName algo
				profitability { dailyElectricityCost dailyProfit dailyRevenue }
			}
		}
	}
`;

export const CALCULATE_QUERY = gql`
	query Calculate($input: CalculationInput!) {
		calculate(input: $input) {
			income electricityCost profit minerId count days rublePrice dataUpdatedAt stale
			dailyCoinProfit { single ltc doge }
		}
	}
`;
