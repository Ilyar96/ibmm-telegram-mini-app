import {createAsyncThunk} from '@reduxjs/toolkit';
import {MakeOrderAction, Order} from '@/types/store';

export const makeOrderAction = createAsyncThunk<
	MakeOrderAction,
	Order
>(`order/makeOrder`, async ({name, order, phone}) => {
	// TODO Добавить отправку заказа
	// const res = await api.post(url,{
	// 	data: {
	// 		name,
	// 		phone,
	// 		order
	// 	}
	// });

	return {
		name,
		phone,
		order,
		error: '',
	};
});
