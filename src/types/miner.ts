import {MinersQuery} from './generated/graphql';

export interface MinerProfitability {
	dailyElectricityCost: number;
	dailyProfit: number;
	dailyRevenue: number;
}

export type Miner = NonNullable<MinersQuery['miners']>['miners'][number];
