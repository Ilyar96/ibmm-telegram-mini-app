export interface SelectOption {
	label: string;
	value: string;
}

export type CalcPeriod = 'день' | 'неделя' | 'месяц';

export type MinersSortColumn = 'name' | 'price' | 'hashrate';

export type SortDirection = 'ascending' | 'descending';
