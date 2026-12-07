import {MinersSortColumn, SortDirection} from '@/types/common';

export interface CatalogFiltersProps {
	className?: string;
}

export interface SortSelectOption {
	label: string;
	sort: MinersSortColumn;
	order: SortDirection;
}

export interface ArrayObjectSelectState<T> {
	selectedOption: T | null;
}