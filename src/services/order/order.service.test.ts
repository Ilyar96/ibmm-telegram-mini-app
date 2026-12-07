import {graphqlClient} from '@/api/graphql/client';
import {SUBMIT_ORDER_MUTATION} from '@/api/graphql/mutations/order';
import {orderService} from './order.service';

jest.mock('@/api/graphql/client', () => ({
	graphqlClient: {request: jest.fn()},
}));

describe('orderService', () => {
	it('sends customer details with the order mutation', () => {
		orderService.addOrderItem('Ada', '+123456789');

		expect(graphqlClient.request).toHaveBeenCalledWith(SUBMIT_ORDER_MUTATION, {
			name: 'Ada',
			phone: '+123456789',
		});
	});
});
