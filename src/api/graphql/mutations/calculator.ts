import {gql} from 'graphql-request';

export const SET_CALCULATOR_MINER_MUTATION = gql`
	mutation SetCalculatorMiner($minerId: ID!, $quantity: Int!) {
		setCalculatorMiner(minerId: $minerId, quantity: $quantity) {
			quantity
			miner { id }
		}
	}
`;

export const CLEAR_CALCULATOR_MINERS_MUTATION = gql`
	mutation ClearCalculatorMiners {
		clearCalculatorMiners { quantity miner { id } }
	}
`;
