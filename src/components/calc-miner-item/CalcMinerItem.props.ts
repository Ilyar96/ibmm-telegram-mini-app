import {Calculation} from '@/services/calculator.service';
import {Miner} from '@/types/miner';

export interface CalcMinerItemProps {
	miner: Miner;
	count: number;
	isResult?: boolean;
	calculation?: Calculation;
}
