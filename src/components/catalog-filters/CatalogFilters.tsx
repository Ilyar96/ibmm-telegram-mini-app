'use client';

import {ChangeEvent, FC, useId, useMemo} from 'react';
import cn from 'classnames';
import Select from 'react-select';
import {Input, Button} from '@components/ui';
import {useAppDispatch, useAppSelector} from '@/hooks/redux';
import {defaultManufacturerOption, sortOptions} from '@/const';
import {CatalogFiltersProps, SortSelectOption} from './CatalogFilters.props';
import {
	getFilterManufacturer,
	getFilterSearch,
} from '@/store/catalogFilters/selectors';
import {
	changeSearch,
	changeSort,
	resetMinerFilter,
} from '@/store/catalogFilters/catalogFilters';
import {SelectOption} from '@/types/common';
import {useMiners} from '@/hooks/useMiners/useMiners';
import {changeManufacturer} from '@/store/catalogFilters/catalogFilters';
import {
	getFilterSortColumn,
	getFilterSortDirection,
} from '@/store/catalogFilters/selectors';

export const CatalogFilters: FC<CatalogFiltersProps> = ({className}) => {
	const manufacturerSelectId = useId();
	const sortSelectId = useId();
	const {data, isLoading} = useMiners({}, false);
	const manufacturerOptions = useMemo(
		() => [
			defaultManufacturerOption,
			...(data?.miners?.manufacturers ?? []).map(m => ({
				label: m,
				value: m,
			})),
		],
		[data?.miners?.manufacturers],
	);
	const dispatch = useAppDispatch();
	const search = useAppSelector(getFilterSearch);
	const manufacturer = useAppSelector(getFilterManufacturer);
	const sortColumn = useAppSelector(getFilterSortColumn);
	const sortDirection = useAppSelector(getFilterSortDirection);
	const selectedSortOption =
		sortOptions.find(
			option => option.sort === sortColumn && option.order === sortDirection,
		) ?? sortOptions[0];
	const isShowResetBtn =
		search !== '' ||
		selectedSortOption !== sortOptions[0] ||
		manufacturer !== manufacturerOptions[0].value;

	const onSearchChange = (e: ChangeEvent<HTMLInputElement>) => {
		dispatch(changeSearch(e.target.value));
	};

	const onResetFilters = () => {
		dispatch(resetMinerFilter());
	};

	const onChangeManufacturer = (option: SelectOption | null) => {
		dispatch(
			changeManufacturer(option?.value || defaultManufacturerOption.value),
		);
	};

	const onChangeSort = (option: SortSelectOption | null) => {
		if (!option) return;

		dispatch(
			changeSort({sortColumn: option.sort, sortDirection: option.order}),
		);
	};

	const onChangeSearch = (value: string) => {
		dispatch(changeSearch(value));
	};

	return (
		<div className={cn('catalog-filters', className)}>
			<Input
				value={search}
				onChange={onSearchChange}
				type="search"
				placeholder="Введите название майнера..."
				setValue={onChangeSearch}
			/>
			<div className="catalog-filters__select-wrapper catalog-filters__select-wrapper--manufacturer">
				<Select
					instanceId={manufacturerSelectId}
					value={{
						label: manufacturer === '' ? 'Все производители' : manufacturer,
						value: manufacturer,
					}}
					onChange={onChangeManufacturer}
					getOptionLabel={(manufacturer: SelectOption) => manufacturer.label}
					getOptionValue={(manufacturer: SelectOption) => manufacturer.value}
					options={manufacturerOptions}
					backspaceRemovesValue={true}
					className="react-select"
					classNamePrefix="react-select"
					isDisabled={isLoading}
				/>
			</div>
			<div className="catalog-filters__select-wrapper">
				<Select
					instanceId={sortSelectId}
					value={selectedSortOption}
					onChange={onChangeSort}
					getOptionLabel={(option: SortSelectOption) => option.label}
					getOptionValue={(option: SortSelectOption) =>
						`${option.sort}-${option.order}`
					}
					options={sortOptions}
					backspaceRemovesValue={true}
					className="react-select"
					classNamePrefix="react-select"
				/>
			</div>
			{isShowResetBtn && (
				<div className="catalog-filters__btn-wrapper">
					<Button
						className="catalog-filters__btn"
						onClick={onResetFilters}
						appearance="danger"
						fullWidth
					>
						Очистить выбор
					</Button>
				</div>
			)}
		</div>
	);
};
