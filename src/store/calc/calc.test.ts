import {mockMiners} from '__tests__/fixtures/miners';
import {
	addMinerToCalc,
	calcSlice,
	changeCommission,
	changeElectricityPrice,
	changeRublePrice,
	reduceMinerFromCalc,
	removeMinerFromCalc,
	removeMinersFromCalc,
	resetCalc,
	setMinerCountInCalc,
	toggleMinerInCalc,
} from './calc';
import {getCalcTotalPrice} from './selectors';
import {makeStore} from '../store';

describe('calcSlice', () => {
	it('calculates fractional prices in kopecks for quantities and totals', () => {
		const first = {...mockMiners[0], price: 236840.07};
		const second = {...mockMiners[1], price: 320000};
		const third = {...mockMiners[2], price: 105000};
		const store = makeStore();
		store.dispatch(addMinerToCalc(first));
		store.dispatch(addMinerToCalc(second));
		store.dispatch(addMinerToCalc(third));
		expect(getCalcTotalPrice(store.getState())).toBe(661840.07);

		store.dispatch(setMinerCountInCalc({miner: first, count: 3}));
		expect(store.getState().calc.data[first.id].totalPrice).toBe(710520.21);
		store.dispatch(reduceMinerFromCalc(first));
		store.dispatch(addMinerToCalc(first));
		expect(store.getState().calc.data[first.id].totalPrice).toBe(710520.21);
	});

	it('adds a miner and updates its quantity and total price', () => {
		const miner = mockMiners[0];
		let state = calcSlice.reducer(undefined, addMinerToCalc(miner));

		expect(state.data[miner.id]).toEqual({
			miner,
			quantity: 1,
			totalPrice: miner.price,
		});

		state = calcSlice.reducer(state, addMinerToCalc(miner));
		expect(state.data[miner.id]).toMatchObject({
			quantity: 2,
			totalPrice: miner.price * 2,
		});
	});

	it('reduces a miner and removes it when its quantity reaches zero', () => {
		const miner = mockMiners[0];
		let state = calcSlice.reducer(undefined, addMinerToCalc(miner));
		state = calcSlice.reducer(state, addMinerToCalc(miner));
		state = calcSlice.reducer(state, reduceMinerFromCalc(miner));
		expect(state.data[miner.id]).toMatchObject({quantity: 1});

		state = calcSlice.reducer(state, reduceMinerFromCalc(miner));
		expect(state.data[miner.id]).toBeUndefined();
	});

	it('toggles and removes selected miners', () => {
		const miner = mockMiners[0];
		let state = calcSlice.reducer(undefined, toggleMinerInCalc(miner));
		expect(state.data[miner.id]).toBeDefined();

		state = calcSlice.reducer(state, toggleMinerInCalc(miner));
		expect(state.data[miner.id]).toBeUndefined();

		state = calcSlice.reducer(state, addMinerToCalc(miner));
		state = calcSlice.reducer(state, removeMinerFromCalc(miner));
		expect(state.data).toEqual({});
	});

	it('normalizes miner counts and recalculates the total price', () => {
		const miner = mockMiners[0];
		let state = calcSlice.reducer(undefined, addMinerToCalc(miner));
		state = calcSlice.reducer(
			state,
			setMinerCountInCalc({miner, count: 3.8}),
		);
		expect(state.data[miner.id]).toMatchObject({
			quantity: 3,
			totalPrice: miner.price * 3,
		});

		state = calcSlice.reducer(
			state,
			setMinerCountInCalc({miner, count: Number.NaN}),
		);
		expect(state.data[miner.id]).toMatchObject({
			quantity: 1,
			totalPrice: miner.price,
		});
	});

	it('clears all calculator items and resets calculator settings', () => {
		const miner = mockMiners[0];
		let state = calcSlice.reducer(undefined, addMinerToCalc(miner));
		state = calcSlice.reducer(state, changeRublePrice(90));
		state = calcSlice.reducer(state, changeCommission(10));
		state = calcSlice.reducer(state, removeMinersFromCalc());
		expect(state.data).toEqual({});

		state = calcSlice.reducer(state, resetCalc());
		expect(state).toEqual({
			data: {},
			rublePrice: 100,
			electricityPrice: 5,
			commission: 0,
		});
	});

	it('clamps calculator settings to their supported ranges', () => {
		let state = calcSlice.reducer(undefined, changeElectricityPrice(100001));
		state = calcSlice.reducer(state, changeCommission(101));
		expect(state.electricityPrice).toBe(100000);
		expect(state.commission).toBe(100);

		state = calcSlice.reducer(state, changeElectricityPrice(Number.NaN));
		state = calcSlice.reducer(state, changeCommission(-1));
		state = calcSlice.reducer(state, changeRublePrice(0));
		expect(state.electricityPrice).toBe(0);
		expect(state.commission).toBe(0);
		expect(state.rublePrice).toBe(0);
	});
});
