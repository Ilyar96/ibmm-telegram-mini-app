import {AxiosInstance} from 'axios';
import {AppDispatch, RootState} from '../store/store';
import {Miner} from './miner';
import {MinersSortColumn, SortDirection} from './common';

export interface AsyncThunkParams {
	dispatch: AppDispatch;
	state: RootState;
	extra: AxiosInstance;
}

export interface MinerFilters {
	search: string;
	manufacturer: string;
	coin: string;
	sortColumn: MinersSortColumn;
	sortDirection: SortDirection;
}

export interface CartItem {
	miner: Omit<Miner, 'profitability'>;
	quantity: number;
}

export type CartMap = Record<string, CartItem>;

export interface CalcItem {
	miner: Miner;
	quantity: number;
	totalPrice: number;
}

export type CalcMap = Record<string, CalcItem>;

export interface Order {
	name: string;
	phone: string;
	order: string;
}

export interface MakeOrderAction extends Order {
	error: string | null;
}
