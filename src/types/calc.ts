import {CalculateQuery} from './generated/graphql';
import {Miner} from './miner';

export type Calculation = NonNullable<NonNullable<CalculateQuery>['calculate']>;

export interface CalculatorItem {
	miner: Miner;
	quantity: number;
}
