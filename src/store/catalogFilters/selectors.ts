import {RootState} from '../store';

export const getFilterSearch = (state: RootState) =>
	state['catalogFilters'].search;
export const getFilterManufacturer = (state: RootState) =>
	state['catalogFilters'].manufacturer;
export const getFilterSortColumn = (state: RootState) =>
	state['catalogFilters'].sortColumn;
export const getFilterSortDirection = (state: RootState) =>
	state['catalogFilters'].sortDirection;
