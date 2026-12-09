import {CoinProfit} from './coins';
import {Miner} from './miner';

export interface CalculationResult {
	income: number;
	electricityCost: number;
	profit: number;
	dailyCoinProfit: CoinProfit;
}

export interface CalculatorItem {
	miner: Miner;
	quantity: number;
}
