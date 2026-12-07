import {gql} from 'graphql-request';

export const MINERS_QUERY = gql`
	query Miners($input: MinersInput!) {
		miners(input: $input) {
			catalog
			dataUpdatedAt
			manufacturers

			miners {
				algo
				coolingType
				formattedModelHashrate
				formattedPrice
				id
				link
				manufacturer
				miningCoin
				modelHashrate
				modelName
				name
				powerConsumption
				price
				priceUnit

				profitability {
					dailyElectricityCost
					dailyProfit
					dailyRevenue
				}
			}

			rublePrice
			stale
			totalCount
		}
	}
`;
