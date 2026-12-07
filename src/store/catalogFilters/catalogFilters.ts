import {createSlice, PayloadAction} from '@reduxjs/toolkit';
import {MinerFilters} from '@/types/store';
import {defaultManufacturerOption} from '@/const';

type CatalogFiltersState = MinerFilters;

const initialState: CatalogFiltersState = {
	search: '',
	coin: '',
	manufacturer: defaultManufacturerOption.value,
	sortColumn: 'name',
	sortDirection: 'ascending',
};

export const catalogFiltersSlice = createSlice({
	name: 'catalogFilters',
	initialState,
	reducers: {
		changeSearch: (state, action: PayloadAction<MinerFilters['search']>) => {
			state.search = action.payload;
		},
		changeManufacturer: (
			state,
			action: PayloadAction<MinerFilters['manufacturer']>,
		) => {
			state.manufacturer = action.payload;
		},
		changeSort: (
			state,
			action: PayloadAction<{
				sortColumn: MinerFilters['sortColumn'];
				sortDirection: MinerFilters['sortDirection'];
			}>,
		) => {
			state.sortColumn = action.payload.sortColumn;
			state.sortDirection = action.payload.sortDirection;
		},
		resetMinerFilter: () => initialState,
	},
});

export const {changeSearch, changeManufacturer, changeSort, resetMinerFilter} =
	catalogFiltersSlice.actions;
