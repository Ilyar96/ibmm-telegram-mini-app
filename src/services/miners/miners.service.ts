import {graphqlClient} from '@/api/graphql/client';
import {MINERS_QUERY} from '@/api/graphql/queries/miners';
import {MinersInput, MinersQuery} from '@/types/generated/graphql';

export const minersService = {
	getMiners(input: MinersInput) {
		return graphqlClient.request<MinersQuery, {input: MinersInput}>(
			MINERS_QUERY,
			{input},
		);
	},
};
