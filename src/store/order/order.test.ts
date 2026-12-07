import {FETCH_STATUS} from '@/types/enums';
import {makeOrderAction} from './apiOrderActions';
import {
	changeCheckoutFormName,
	changeCheckoutFormPhone,
	orderSlice,
	resetCheckoutForm,
} from './order';

describe('orderSlice', () => {
	it('updates and resets checkout form fields', () => {
		let state = orderSlice.reducer(
			undefined,
			changeCheckoutFormName('Ada'),
		);
		state = orderSlice.reducer(
			state,
			changeCheckoutFormPhone('+123456789'),
		);
		expect(state).toMatchObject({name: 'Ada', phone: '+123456789'});

		state = orderSlice.reducer(state, resetCheckoutForm());
		expect(state).toMatchObject({name: '', phone: ''});
	});

	it('tracks the order request lifecycle and clears form data on success', () => {
		const order = {name: 'Ada', phone: '+123456789', order: 'order-data'};
		let state = orderSlice.reducer(
			undefined,
			changeCheckoutFormName(order.name),
		);
		state = orderSlice.reducer(
			state,
			changeCheckoutFormPhone(order.phone),
		);
		state = orderSlice.reducer(state, makeOrderAction.pending('request-id', order));
		expect(state.status).toBe(FETCH_STATUS.PENDING);
		expect(state.error).toBeNull();

		state = orderSlice.reducer(
			state,
			makeOrderAction.fulfilled(
				{...order, error: ''},
				'request-id',
				order,
			),
		);
		expect(state).toMatchObject({
			name: '',
			phone: '',
			error: null,
			status: FETCH_STATUS.FULFILLED,
		});
	});

	it('reports failure and retains the entered form data', () => {
		const order = {name: 'Ada', phone: '+123456789', order: 'order-data'};
		let state = orderSlice.reducer(
			undefined,
			changeCheckoutFormName(order.name),
		);
		state = orderSlice.reducer(
			state,
			changeCheckoutFormPhone(order.phone),
		);
		state = orderSlice.reducer(
			state,
			makeOrderAction.rejected(new Error('offline'), 'request-id', order),
		);

		expect(state).toMatchObject({
			name: order.name,
			phone: order.phone,
			error: 'Не удалось оформить заказ. Проверьте подключение к интернету.',
			status: FETCH_STATUS.REJECTED,
		});
	});
});
