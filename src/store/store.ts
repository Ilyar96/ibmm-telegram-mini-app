import {combineReducers, configureStore} from '@reduxjs/toolkit';
import {calcSlice} from './calc/calc';
import {orderSlice} from './order/order';
import {catalogFiltersSlice} from './catalogFilters/catalogFilters';
import {CALC_LOCAL_STORAGE_KEY} from '@/const';
import {isMinerMap, loadFromStorage, saveToStorage} from '@/utils/storage';
import {normalizeCount} from '@/utils/normalizeCount';

const rootReducer = combineReducers({
	catalogFilters: catalogFiltersSlice.reducer,
	calc: calcSlice.reducer,
	order: orderSlice.reducer,
});

export const initialServerState = rootReducer(undefined, {type: '@@INIT'});

export const makeStore = () => {
	const savedCalcData =
		(typeof window === 'undefined'
			? null
			: loadFromStorage(CALC_LOCAL_STORAGE_KEY, isMinerMap)) ?? {};
	for (const item of Object.values(savedCalcData)) {
		item.quantity = normalizeCount(item.quantity);
		item.totalPrice = item.quantity * item.miner.price;
	}

	const store = configureStore({
		reducer: rootReducer,
		preloadedState: {
			calc: {
				...calcSlice.getInitialState(),
				data: savedCalcData,
			},
		},
	});

	let previousCalcData = store.getState().calc.data;
	store.subscribe(() => {
		const {calc} = store.getState();
		if (calc.data !== previousCalcData) {
			previousCalcData = calc.data;
			saveToStorage(CALC_LOCAL_STORAGE_KEY, calc.data, isMinerMap);
		}
	});

	return store;
};

export type AppStore = ReturnType<typeof makeStore>;
// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<AppStore['getState']>;
// Inferred type: {posts: PostsState, comments: CommentsState, users: UsersState}
export type AppDispatch = AppStore['dispatch'];
