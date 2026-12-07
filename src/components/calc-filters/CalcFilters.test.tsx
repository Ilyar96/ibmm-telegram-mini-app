import {useAppDispatch, useAppSelector} from '@/hooks/redux';
import {useCoins} from '@/hooks/useCoins/useCoins';
import {
	getCalcElectricityPrice,
	getCommissionPercent,
} from '@/store/calc/selectors';
import {fireEvent, render, screen} from '@testing-library/react';
import {CalcFilters} from './CalcFilters';
import userEvent from '@testing-library/user-event';
import {createCoinsResult} from '__tests__/factories/coins';
import {changeCommission, changeElectricityPrice} from '@/store/calc/calc';
import type {CoinsQuery} from '@/types/generated/graphql';

jest.mock('@/hooks/redux', () => ({
	useAppDispatch: jest.fn(),
	useAppSelector: jest.fn(),
}));

jest.mock('@/hooks/useCoins', () => ({
	useCoins: jest.fn(),
}));

jest.mock('../calc-add-devices-list/CalcAddDevicesList', () => ({
	CalcAddDevicesList: ({onClose}: {onClose: () => void}) => (
		<div data-testid="devices-list">
			<button onClick={onClose}>Close</button>
		</div>
	),
}));

const mockedUseAppDispatch = jest.mocked(useAppDispatch);
const mockedUseAppSelector = jest.mocked(useAppSelector);
const mockedUseCoins = jest.mocked(useCoins);

describe('CalcFilters', () => {
	const dispatch = jest.fn();
	let user: ReturnType<typeof userEvent.setup>;

	beforeEach(() => {
		user = userEvent.setup();
		jest.clearAllMocks();

		mockedUseAppDispatch.mockReturnValue(dispatch);

		mockedUseAppSelector.mockImplementation(selector => {
			if (selector === getCalcElectricityPrice) return 5;
			if (selector === getCommissionPercent) return 2;

			return undefined;
		});

		mockedUseCoins.mockReturnValue(createCoinsResult());
	});

	it('renders the electricity price and fee', () => {
		render(<CalcFilters />);

		const commissionInput = screen.getByTestId('commission-input');
		const electricityInput = screen.getByTestId('electricity-input');

		expect(electricityInput).toHaveValue(5);
		expect(commissionInput).toHaveValue(2);
	});

	it('opens the device list when clicked', async () => {
		render(<CalcFilters />);

		await user.click(screen.getByTestId('add-button'));

		expect(screen.getByTestId('devices-list')).toBeInTheDocument();
	});

	it('closes the device list when the toggle is clicked again', async () => {
		render(<CalcFilters />);

		await user.click(screen.getByTestId('add-button'));

		expect(screen.getByTestId('devices-list')).toBeInTheDocument();

		await user.click(screen.getByTestId('add-button'));

		expect(screen.queryByTestId('devices-list')).not.toBeInTheDocument();
	});

	it.each([
		['loading', undefined, false, 'Загрузка...'],
		['error', undefined, true, 'Курс недоступен'],
		['missing rate', {coins: null}, false, 'Курс недоступен'],
		[
			'success',
			{coins: {rublePrice: 90, stale: false, dataUpdatedAt: '', coins: []}},
			false,
			'90 ₽ за USD',
		],
		[
			'cached data',
			{coins: {rublePrice: 90, stale: true, dataUpdatedAt: '', coins: []}},
			false,
			'90 ₽ за USD (сохранённые данные)',
		],
	] satisfies [string, CoinsQuery | undefined, boolean, string][])(
		'renders the exchange rate state for %s',
		(_, data, isError, expectedText) => {
			mockedUseCoins.mockReturnValue(
				createCoinsResult({
					isError,
					data,
				}),
			);

			render(<CalcFilters />);

			expect(screen.queryByText(expectedText)).toBeInTheDocument();
		},
	);

	it('dispatches electricity price changes', async () => {
		const value = '7.5';

		render(<CalcFilters />);

		fireEvent.change(screen.getByTestId('electricity-input'), {
			target: {value: '7.5'},
		});

		expect(dispatch).toHaveBeenLastCalledWith(
			changeElectricityPrice(Number(value)),
		);
	});

	it('dispatches fee changes', () => {
		const value = '7.5';

		render(<CalcFilters />);

		fireEvent.change(screen.getByTestId('commission-input'), {
			target: {value: '7.5'},
		});

		expect(dispatch).toHaveBeenLastCalledWith(changeCommission(Number(value)));
	});
});
