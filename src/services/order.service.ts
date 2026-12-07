import {graphqlClient} from '@/api/graphql/client';
import {SubmitOrderMutation} from '@/types/generated/graphql';
import {SUBMIT_ORDER_MUTATION} from '@/api/graphql/mutations/order';

export const orderService = {
	addOrderItem(name: string, phone: string) {
		return graphqlClient.request<SubmitOrderMutation>(SUBMIT_ORDER_MUTATION, {
			name,
			phone,
		});
	},
};
