import {gql} from 'graphql-request';

export const SUBMIT_ORDER_MUTATION = gql`
	mutation SubmitOrder($name: String!, $phone: String!) {
		submitOrder(name: $name, phone: $phone) {
			name
			phone
		}
	}
`;
