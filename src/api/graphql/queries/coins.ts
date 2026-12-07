import {gql} from 'graphql-request';

export const COINS_QUERY = gql`
	query Coins {
		coins {
			coins {
				algorithm
				coin
				difficulty
				id
				name
				network_hashrate
				price
				reward
				reward_block
				reward_unit
				type
				updated
				volume
			}
			dataUpdatedAt
			rublePrice
			stale
		}
	}
`;
