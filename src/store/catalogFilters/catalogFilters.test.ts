import {
	catalogFiltersSlice,
	changeManufacturer,
	changeSearch,
	changeSort,
	resetMinerFilter,
} from './catalogFilters';

describe('catalogFiltersSlice', () => {
	it('updates search, manufacturer, and sorting filters', () => {
		let state = catalogFiltersSlice.reducer(undefined, changeSearch('Antminer'));
		state = catalogFiltersSlice.reducer(state, changeManufacturer('Bitmain'));
		state = catalogFiltersSlice.reducer(
			state,
			changeSort({sortColumn: 'price', sortDirection: 'descending'}),
		);

		expect(state).toMatchObject({
			search: 'Antminer',
			manufacturer: 'Bitmain',
			sortColumn: 'price',
			sortDirection: 'descending',
		});
	});

	it('resets filters to their initial values', () => {
		const changedState = catalogFiltersSlice.reducer(
			catalogFiltersSlice.reducer(undefined, changeSearch('Antminer')),
			resetMinerFilter(),
		);

		expect(changedState).toEqual(catalogFiltersSlice.getInitialState());
	});
});
