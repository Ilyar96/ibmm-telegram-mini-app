import {Calculation} from '@/types/calc';
import {Miner} from '@/types/miner';

export interface CalcMinerItemProps {
	miner: Miner;
	count: number;
	isResult?: boolean;
	calculation?: Calculation;
}
