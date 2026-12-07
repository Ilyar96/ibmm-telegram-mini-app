import {gql} from 'graphql-request';

export const CART_MUTATION = gql`
	mutation SetCartItem($minerId: ID!, $quantity: Int!) {
		setCartItem(minerId: $minerId, quantity: $quantity) {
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
