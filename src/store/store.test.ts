import {mockMiners} from '__tests__/fixtures/miners';
import {addMinerToCalc} from './calc/calc';
import {initialServerState, makeStore} from './store';

describe('store', () => {
	it('exposes an empty initial server state', () => {
		expect(initialServerState.calc.data).toEqual({});
		expect(initialServerState.order.name).toBe('');
		expect(initialServerState.catalogFilters.search).toBe('');
	});

	it('ignores saved calculator data and does not overwrite it', () => {
		const miner = mockMiners[0];
		const savedData = JSON.stringify({
			[miner.id]: {miner, quantity: 3, totalPrice: 1},
		});
		localStorage.setItem('calc', savedData);

		const store = makeStore();
		expect(store.getState().calc.data).toEqual({});

		store.dispatch(addMinerToCalc(miner));
		expect(store.getState().calc.data[miner.id]).toEqual({
			miner,
			quantity: 1,
			totalPrice: miner.price,
		});
		expect(localStorage.getItem('calc')).toBe(savedData);
		expect(makeStore().getState().calc.data).toEqual({});
		localStorage.removeItem('calc');
	});
});
