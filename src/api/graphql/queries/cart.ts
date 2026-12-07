import {gql} from 'graphql-request';

export const CART_QUERY = gql`
	query GetCart {
		cart {
			quantity
			miner {
				algo
				coolingType
				formattedModelHashrate
				formattedPrice
				hardwareSource
				hardwareUpdatedAt
				id
				link
				manufacturer
				miningCoin
				modelHashrate
				modelName
				name
				powerConsumption
				price
				priceCondition
				priceSource
				priceStale
				priceUnit
				priceUpdatedAt
				priceUrl
				priceUsd
			}
		}
	}
`;
