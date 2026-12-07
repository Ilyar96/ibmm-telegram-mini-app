import {combineReducers, configureStore} from '@reduxjs/toolkit';
import {calcSlice} from './calc/calc';
import {orderSlice} from './order/order';
import {catalogFiltersSlice} from './catalogFilters/catalogFilters';

const rootReducer = combineReducers({
	catalogFilters: catalogFiltersSlice.reducer,
	calc: calcSlice.reducer,
	order: orderSlice.reducer,
});

export const initialServerState = rootReducer(undefined, {type: '@@INIT'});

export const makeStore = () =>
	configureStore({
		reducer: rootReducer,
	});

export type AppStore = ReturnType<typeof makeStore>;
// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<AppStore['getState']>;
// Inferred type: {posts: PostsState, comments: CommentsState, users: UsersState}
export type AppDispatch = AppStore['dispatch'];
