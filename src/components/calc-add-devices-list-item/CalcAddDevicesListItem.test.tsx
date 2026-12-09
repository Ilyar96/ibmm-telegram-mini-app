import {render, screen} from '@testing-library/react';
import {CalcAddDevicesListItem} from './CalcAddDevicesListItem';
import {mockMiners} from '__tests__/fixtures/miners';
import {useCalculator} from '@/hooks/useCalculator';
import {createCalculatorResult} from '__tests__/factories/calculator';
import userEvent from '@testing-library/user-event';

jest.mock('@/hooks/useCalculator', () => ({
	useCalculator: jest.fn(),
}));

const mockedUseCalculator = jest.mocked(useCalculator);

describe('CalcAddDevicesListItem', () => {
	const miner = mockMiners[0];
	const setMiner = jest.fn();

	beforeEach(() => {
		mockedUseCalculator.mockReturnValue(createCalculatorResult({setMiner}));
	});

	describe('Рендеринг', () => {
		it('отображает название устройства', () => {
			render(<CalcAddDevicesListItem miner={miner} />);

			expect(screen.getByText(miner.name)).toBeInTheDocument();
		});

		it('отображает индикатор добавления, если устройство не выбрано', () => {
			render(<CalcAddDevicesListItem miner={miner} />);

			const button = screen.getByRole('button');

			expect(button).toHaveTextContent('+');
			expect(button).not.toHaveClass('calc-add-devices-list-item--selected');
		});

		it('отображает индикатор выбора и selected-класс, если устройство выбрано', () => {
			const calculatorMiners = mockMiners.map(miner => ({miner, quantity: 1}));
			mockedUseCalculator.mockReturnValue(
				createCalculatorResult({calculatorMiners}),
			);

			render(<CalcAddDevicesListItem miner={miner} />);

			const button = screen.getByRole('button');

			expect(button).toHaveTextContent('✓');
			expect(button).toHaveClass('calc-add-devices-list-item--selected');
		});
	});

	describe('Обработка событий', () => {
		let user: ReturnType<typeof userEvent.setup>;

		beforeEach(() => {
			user = userEvent.setup();
		});

		it('добавляет устройство при нажатии, если оно не выбрано', async () => {
			render(<CalcAddDevicesListItem miner={miner} />);

			const button = screen.getByRole('button');

			await user.click(button);

			expect(setMiner).toHaveBeenCalledTimes(1);
			expect(setMiner).toHaveBeenCalledWith({
				minerId: miner.id,
				quantity: 1,
			});
		});

		it('удаляет устройство при нажатии, если оно уже выбрано', async () => {
			mockedUseCalculator.mockReturnValue(
				createCalculatorResult({
					setMiner,
					calculatorMiners: [
						{
							miner,
							quantity: 1,
						},
					],
				}),
			);

			render(<CalcAddDevicesListItem miner={miner} />);

			const button = screen.getByRole('button');

			await user.click(button);

			expect(setMiner).toHaveBeenCalledTimes(1);
			expect(setMiner).toHaveBeenCalledWith({
				minerId: miner.id,
				quantity: 0,
			});
		});
	});

	describe('Состояние кнопки', () => {
		it('блокирует кнопку при isUpdating', () => {
			mockedUseCalculator.mockReturnValue(
				createCalculatorResult({
					isUpdating: true,
				}),
			);

			render(<CalcAddDevicesListItem miner={miner} />);

			const button = screen.getByRole('button');

			expect(button).toBeDisabled();
		});

		it.each([
			['загрузке', {isLoading: true, isError: false}],
			['ошибке', {isLoading: false, isError: true}],
		])('блокирует кнопку при %s minersQuery', (_, minersQuery) => {
			mockedUseCalculator.mockReturnValue(
				createCalculatorResult({
					setMiner,
					minersQuery: {
						...minersQuery,
					},
				}),
			);

			render(<CalcAddDevicesListItem miner={miner} />);

			expect(screen.getByRole('button')).toBeDisabled();
		});
	});
});
