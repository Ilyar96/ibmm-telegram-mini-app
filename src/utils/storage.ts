import {CalcMap} from '@/types/store';

const isRecord = (value: unknown): value is Record<string, unknown> =>
	typeof value === 'object' && value !== null && !Array.isArray(value);

const isFiniteNumber = (value: unknown): value is number =>
	typeof value === 'number' && Number.isFinite(value);

export const isMinerMap = (value: unknown): value is CalcMap => {
	if (!isRecord(value)) return false;

	return Object.entries(value).every(([id, item]) => {
		if (!isRecord(item) || !isRecord(item.miner)) return false;
		const miner = item.miner;
		const profitability = miner.profitability;
		return (
			miner.id === id &&
			[
				'algo',
				'coolingType',
				'formattedModelHashrate',
				'formattedPrice',
				'link',
				'manufacturer',
				'miningCoin',
				'modelName',
				'name',
				'priceUnit',
			].every(key => typeof miner[key] === 'string') &&
			isFiniteNumber(miner.modelHashrate) &&
			(typeof miner.powerConsumption === 'string' ||
				isFiniteNumber(miner.powerConsumption)) &&
			isFiniteNumber(miner.price) &&
			miner.price >= 0 &&
			(profitability == null ||
				(isRecord(profitability) &&
					isFiniteNumber(profitability.dailyElectricityCost) &&
					isFiniteNumber(profitability.dailyProfit) &&
					isFiniteNumber(profitability.dailyRevenue))) &&
			isFiniteNumber(item.count) &&
			item.count >= 0 &&
			isFiniteNumber(item.totalPrice)
		);
	});
};

export const loadFromStorage = <T>(
	key: string,
	isValid: (value: unknown) => value is T,
): T | null => {
	try {
		const stored = localStorage.getItem(key);
		if (stored === null) return null;

		const data: unknown = JSON.parse(stored);
		if (!isValid(data)) throw new Error('Invalid stored data');
		return data;
	} catch (error) {
		console.error(
			`Не удалось загрузить данные из localStorage (${key}):`,
			error,
		);
		return null;
	}
};

export const saveToStorage = <T>(
	key: string,
	value: T,
	isValid: (value: unknown) => value is T,
): void => {
	try {
		if (!isValid(value)) throw new Error('Invalid data for storage');
		localStorage.setItem(key, JSON.stringify(value));
	} catch (error) {
		console.error(
			`Не удалось сохранить данные в localStorage (${key}):`,
			error,
		);
	}
};
