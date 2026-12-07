import {createSlice, PayloadAction} from '@reduxjs/toolkit';
import {Miner} from '@/types/miner';
import {CalcMap} from '@/types/store';
import {normalizeCount} from '@/utils/normalizeCount';
import {multiplyPrice} from '@/utils/price';

export interface CalcState {
	data: CalcMap;
	rublePrice: number;
	electricityPrice: number;
	commission: number;
}

const initialState: CalcState = {
	data: {},
	rublePrice: 100,
	electricityPrice: 5,
	commission: 0,
};

export const calcSlice = createSlice({
	name: 'calc',
	initialState,
	reducers: {
		addMinerToCalc: (state, action: PayloadAction<Miner>) => {
			const miner = action.payload;

			if (!state.data[miner.id]) {
				state.data[miner.id] = {
					miner,
					quantity: 1,
					totalPrice: miner.price,
				};
			} else {
				++state.data[miner.id].quantity;
				state.data[miner.id].totalPrice = multiplyPrice(
					state.data[miner.id].miner.price, state.data[miner.id].quantity,
				);
			}
		},
		reduceMinerFromCalc: (state, action: PayloadAction<Miner>) => {
			const miner = action.payload;

			if (!state.data[miner.id]) {
				return;
			}

			if (state.data[miner.id].quantity === 1) {
				delete state.data[miner.id];
			} else {
				--state.data[miner.id].quantity;
				state.data[miner.id].totalPrice = multiplyPrice(
					state.data[miner.id].miner.price, state.data[miner.id].quantity,
				);
			}
		},
		removeMinerFromCalc: (state, action: PayloadAction<Miner>) => {
			const miner = action.payload;

			if (!state.data[miner.id]) {
				return;
			}

			delete state.data[miner.id];
		},
		toggleMinerInCalc: (state, action: PayloadAction<Miner>) => {
			const miner = action.payload;

			if (!state.data[miner.id]) {
				state.data[miner.id] = {
					miner,
					quantity: 1,
					totalPrice: miner.price,
				};
			} else {
				delete state.data[miner.id];
			}
		},
		removeMinersFromCalc: state => {
			state.data = {};
		},
		setMinerCountInCalc: (
			state,
			action: PayloadAction<{miner: Miner; count: number}>,
		) => {
			const {id} = action.payload.miner;

			if (!state.data[id]) {
				return;
			}

			const newCount = normalizeCount(action.payload.count);

			state.data[id].quantity = newCount;
			state.data[id].totalPrice = multiplyPrice(state.data[id].miner.price, newCount);
		},
		resetCalc: () => initialState,
		changeElectricityPrice(state, action: PayloadAction<number>) {
			state.electricityPrice = Number.isFinite(action.payload)
				? Math.min(100000, Math.max(0, action.payload))
				: 0;
		},
		changeRublePrice(state, action: PayloadAction<number>) {
			state.rublePrice = action.payload > 0 ? action.payload : 0;
		},
		changeCommission(state, action: PayloadAction<number>) {
			if (!Number.isFinite(action.payload) || action.payload < 0) {
				state.commission = 0;
			} else if (action.payload > 100) {
				state.commission = 100;
			} else {
				state.commission = action.payload;
			}
		},
	},
});

export const {
	addMinerToCalc,
	reduceMinerFromCalc,
	removeMinerFromCalc,
	toggleMinerInCalc,
	resetCalc,
	removeMinersFromCalc,
	setMinerCountInCalc,
	changeElectricityPrice,
	changeRublePrice,
	changeCommission,
} = calcSlice.actions;
