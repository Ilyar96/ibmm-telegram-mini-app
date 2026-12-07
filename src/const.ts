import {SortSelectOption} from '@/components/catalog-filters/CatalogFilters.props';
import {SelectOption} from '@/types/common';

export const defaultManufacturerOption: SelectOption = {
	label: 'Все производители',
	value: '',
};

export const sortOptions: SortSelectOption[] = [
	{
		label: 'По названию (A—Z)',
		sort: 'name',
		order: 'ascending',
	},
	{
		label: 'По названию (Z—A)',
		sort: 'name',
		order: 'descending',
	},
	{
		label: 'По цене (сначала дешевле)',
		sort: 'price',
		order: 'ascending',
	},
	{
		label: 'По цене (сначала дороже)',
		sort: 'price',
		order: 'descending',
	},
	{
		label: 'По хэшрейту (сначала меньше)',
		sort: 'hashrate',
		order: 'ascending',
	},
	{
		label: 'По хэшрейту (сначала больше)',
		sort: 'hashrate',
		order: 'descending',
	},
];

export const MINERS_PER_PAGE = 12;
export const CART_LOCAL_STORAGE_KEY = 'cart';
export const CALC_LOCAL_STORAGE_KEY = 'calc';
export const PRICE_UNIT = '₽';
export const PORTAL_ERROR_MSG =
	'There is no portal container in markup. Please add portal container with proper id attribute.';
export const REMOVE_ITEM_FROM_CART_TEXT =
	'Вы точно хотите удалить выбранный товар?';
