import {createSelector} from '@reduxjs/toolkit';
import {RootState} from '../store';
import {priceInKopecks} from '@/utils/price';

export const getCalcData = (state: RootState) => state['calc'].data;
export const getCalcDataById = (state: RootState, id: string) =>
	state['calc'].data[id];
export const getCalcTotalCount = createSelector(getCalcData, data =>
	Object.values(data).reduce((total, item) => total + item.quantity, 0),
);
export const getCalcTotalPrice = createSelector(getCalcData, data =>
	Object.values(data).reduce((total, item) => total + priceInKopecks(item.totalPrice), 0) / 100,
);
export const getCalcElectricityPrice = (state: RootState) =>
	state['calc'].electricityPrice;
export const getUserRublePrice = (state: RootState) => state['calc'].rublePrice;
export const getCommissionPercent = (state: RootState) =>
	state['calc'].commission;
