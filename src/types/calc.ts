import { CoinProfit } from "./coins";

export interface CalculationResult {
	income: number;
	electricityCost: number;
	profit: number;
	dailyCoinProfit: CoinProfit;
}