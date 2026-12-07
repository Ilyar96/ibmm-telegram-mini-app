import {FETCH_STATUS} from '@/types/enums';
import {createSlice, PayloadAction} from '@reduxjs/toolkit';
import {makeOrderAction} from './apiOrderActions';

interface OrderState {
	name: string;
	phone: string;
	status: FETCH_STATUS;
	error: null | string;
}

const initialState: OrderState = {
	name: '',
	phone: '',
	status: FETCH_STATUS.IDLE,
	error: null,
};

export const orderSlice = createSlice({
	name: 'order',
	initialState,
	reducers: {
		changeCheckoutFormName: (state, action: PayloadAction<string>) => {
			state.name = action.payload;
		},
		changeCheckoutFormPhone: (state, action: PayloadAction<string>) => {
			state.phone = action.payload;
		},
		resetCheckoutForm: state => {
			state.name = '';
			state.phone = '';
		},
	},
	extraReducers(builder) {
		builder
			.addCase(makeOrderAction.pending, state => {
				state.error = null;
				state.status = FETCH_STATUS.PENDING;
			})
			.addCase(makeOrderAction.fulfilled, state => {
				state.name = '';
				state.phone = '';
				state.error = null;
				state.status = FETCH_STATUS.FULFILLED;
			})
			.addCase(makeOrderAction.rejected, state => {
				state.error =
					'Не удалось оформить заказ. Проверьте подключение к интернету.';
				state.status = FETCH_STATUS.REJECTED;
			});
	},
});

export const {
	resetCheckoutForm,
	changeCheckoutFormName,
	changeCheckoutFormPhone,
} = orderSlice.actions;
