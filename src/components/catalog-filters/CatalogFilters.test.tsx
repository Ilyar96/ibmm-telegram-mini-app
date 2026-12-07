import {fireEvent, render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {CatalogFilters} from './CatalogFilters';
import {useAppDispatch, useAppSelector} from '@/hooks/redux';
import {useMiners} from '@/hooks/useMiners/useMiners';
import {createMinersResult} from '__tests__/factories/miners';
import {mockMiners} from '__tests__/fixtures/miners';
import {
	getFilterManufacturer,
	getFilterSearch,
	getFilterSortColumn,
	getFilterSortDirection,
} from '@/store/catalogFilters/selectors';
import {
	changeManufacturer,
	changeSearch,
	changeSort,
	resetMinerFilter,
} from '@/store/catalogFilters/catalogFilters';

jest.mock('@/hooks/redux', () => ({
	useAppDispatch: jest.fn(),
	useAppSelector: jest.fn(),
}));

jest.mock('@/hooks/useMiners', () => ({
	useMiners: jest.fn(),
}));

jest.mock('react-select', () => ({
	__esModule: true,
	default: ({
		options,
		onChange,
		value,
		isDisabled,
		instanceId,
	}: {
		options: Array<{
			label: string;
			value: string;
			sort?: string;
			order?: string;
		}>;
		onChange: (option: object | null) => void;
		value: object;
		isDisabled?: boolean;
		instanceId: string;
	}) => (
		<select
			aria-label={instanceId}
			disabled={isDisabled}
			value={String((value as {value?: string}).value ?? '')}
			onChange={event => {
				const option = options.find(
					item =>
						String(item.value ?? `${item.sort}-${item.order}`) ===
						event.target.value,
				);
				onChange(option ?? null);
			}}
		>
			{options.map(option => (
				<option
					key={`${option.sort ?? option.value}-${option.order ?? ''}`}
					value={String(option.value ?? `${option.sort}-${option.order}`)}
				>
					{option.label}
				</option>
			))}
		</select>
	),
}));

const mockedUseAppDispatch = jest.mocked(useAppDispatch);
const mockedUseAppSelector = jest.mocked(useAppSelector);
const mockedUseMiners = jest.mocked(useMiners);

describe('CatalogFilters', () => {
	const dispatch = jest.fn();

	beforeEach(() => {
		jest.clearAllMocks();
		mockedUseAppDispatch.mockReturnValue(dispatch);
		mockedUseAppSelector.mockImplementation(selector => {
			if (selector === getFilterSearch) return '';
			if (selector === getFilterManufacturer) return '';
			if (selector === getFilterSortColumn) return 'name';
			if (selector === getFilterSortDirection) return 'ascending';
			return undefined;
		});
		mockedUseMiners.mockReturnValue(
			createMinersResult({
				mockMiners: [
					mockMiners[0],
					{...mockMiners[1], manufacturer: 'MicroBT'},
				],
			}),
		);
	});

	it('dispatches search changes', () => {
		render(<CatalogFilters />);
		fireEvent.change(screen.getByTestId('input'), {target: {value: 'L7'}});
		expect(dispatch).toHaveBeenCalledWith(changeSearch('L7'));
	});

	it('dispatches manufacturer selection', () => {
		render(<CatalogFilters />);
		const selects = screen.getAllByRole('combobox');
		fireEvent.change(selects[0], {target: {value: 'Bitmain'}});
		expect(dispatch).toHaveBeenCalledWith(changeManufacturer('Bitmain'));
	});

	it('dispatches sort selection', () => {
		render(<CatalogFilters />);
		const selects = screen.getAllByRole('combobox');
		fireEvent.change(selects[1], {target: {value: 'price-ascending'}});
		expect(dispatch).toHaveBeenCalledWith(
			changeSort({sortColumn: 'price', sortDirection: 'ascending'}),
		);
	});

	it('shows and handles the reset button', async () => {
		const user = userEvent.setup();
		mockedUseAppSelector.mockImplementation(selector => {
			if (selector === getFilterSearch) return 'L7';
			if (selector === getFilterManufacturer) return '';
			if (selector === getFilterSortColumn) return 'name';
			if (selector === getFilterSortDirection) return 'ascending';
			return undefined;
		});
		render(<CatalogFilters />);

		await user.click(screen.getByRole('button', {name: 'Очистить выбор'}));
		expect(dispatch).toHaveBeenCalledWith(resetMinerFilter());
	});

	it('clears search through the Input clear button', async () => {
		const user = userEvent.setup();
		mockedUseAppSelector.mockImplementation(selector => {
			if (selector === getFilterSearch) return 'L7';
			if (selector === getFilterManufacturer) return '';
			if (selector === getFilterSortColumn) return 'name';
			if (selector === getFilterSortDirection) return 'ascending';
			return undefined;
		});
		render(<CatalogFilters />);

		await user.click(screen.getByTestId('button'));
		expect(dispatch).toHaveBeenCalledWith(changeSearch(''));
	});
});
