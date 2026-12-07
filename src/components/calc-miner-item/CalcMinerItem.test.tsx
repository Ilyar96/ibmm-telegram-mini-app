import {act, fireEvent, render, screen} from '@testing-library/react';
import {CalcMinerItem} from './CalcMinerItem';
import {mockMiners} from '__tests__/fixtures/miners';
import {useCalculator} from '@/hooks/useCalculator/useCalculator';
import {createCalculatorResult} from '__tests__/factories/calculator';
import {mockCalculation} from '__tests__/fixtures/calculator';
import {formatNumber} from '@/utils/formatNumber';
import {PRICE_UNIT} from '@/const';
import userEvent from '@testing-library/user-event';

jest.mock('@/hooks/useCalculator', () => ({
	useCalculator: jest.fn(),
}));

const mockedUseCalculator = jest.mocked(useCalculator);

describe('CalcMinerItem', () => {
	const miner = mockMiners[0];
	const setMiner = jest.fn();

	beforeEach(() => {
		setMiner.mockClear();
		mockedUseCalculator.mockReturnValue(createCalculatorResult({setMiner}));
	});

	describe('Rendering', () => {
		it('renders miner information in cart mode', () => {
			render(<CalcMinerItem miner={miner} count={1} />);

			const img = screen.getByTestId('miner-image');

			expect(
				screen.getByText(`${miner.manufacturer} ${miner.modelName}`),
			).toBeInTheDocument();

			expect(
				screen.getByText(miner.formattedModelHashrate),
			).toBeInTheDocument();

			expect(screen.getByTestId('delete-button')).toBeInTheDocument();

			expect(screen.getByTestId('quantity-wrapper')).toBeInTheDocument();

			expect(img).toBeInTheDocument();
			expect(img).toHaveAttribute('alt', miner.name);
		});

		it('renders miner information in result mode', () => {
			render(<CalcMinerItem miner={miner} count={1} isResult />);

			expect(
				screen.getByText(`${miner.manufacturer} ${miner.name}`),
			).toBeInTheDocument();

			expect(screen.getByText('1 шт')).toBeInTheDocument();

			expect(screen.queryByTestId('delete-button')).not.toBeInTheDocument();

			expect(screen.queryByTestId('quantity-wrapper')).not.toBeInTheDocument();
		});

		it('renders financial metrics when a calculation is available', () => {
			render(
				<CalcMinerItem
					miner={miner}
					count={1}
					isResult
					calculation={mockCalculation}
				/>,
			);

			const {dailyCoinProfit, electricityCost, profit} = mockCalculation;

			expect(screen.getByText('Награда:')).toBeInTheDocument();

			if (dailyCoinProfit.single != null) {
				expect(screen.getByTestId('coin-profit-value')).toHaveTextContent(
					`${formatNumber(dailyCoinProfit.single, 12)} ${miner.miningCoin}`,
				);
			} else {
				if (dailyCoinProfit.doge != null) {
					expect(screen.getByTestId('doge-coin-profit')).toHaveTextContent(
						`${formatNumber(dailyCoinProfit.doge, 12)} DOGE`,
					);
				}

				if (dailyCoinProfit.ltc != null) {
					expect(screen.getByTestId('ltc-coin-profit')).toHaveTextContent(
						`${formatNumber(dailyCoinProfit.ltc, 12)} LTC`,
					);
				}
			}

			expect(screen.getByText('Стоимость эл-ва:')).toBeInTheDocument();
			expect(
				screen.getByText(`${formatNumber(electricityCost, 2)} ${PRICE_UNIT}`),
			).toBeInTheDocument();

			expect(screen.getByText('Прибыль:')).toBeInTheDocument();
			expect(
				screen.getByText(`${formatNumber(profit, 2)} ${PRICE_UNIT}`),
			).toBeInTheDocument();
		});

		it('hides financial metrics without a calculation', () => {
			render(<CalcMinerItem miner={miner} count={1} isResult />);

			expect(screen.queryByText('Награда:')).not.toBeInTheDocument();

			expect(screen.queryByTestId('coin-profit-value')).not.toBeInTheDocument();

			expect(screen.queryByText('Стоимость эл-ва:')).not.toBeInTheDocument();

			expect(screen.queryByText('Прибыль:')).not.toBeInTheDocument();
		});
	});

	describe('Changing quantity', () => {
		it('submits miner quantity changes', async () => {
			render(<CalcMinerItem miner={miner} count={1} />);

			const quantityInput = screen.getByTestId('quantity-uncontrolled-input');

			fireEvent.change(quantityInput, {
				target: {value: '3'},
			});

			fireEvent.blur(quantityInput);

			expect(setMiner).toHaveBeenCalledTimes(1);
			expect(setMiner).toHaveBeenCalledWith(
				{
					minerId: miner.id,
					quantity: 3,
				},
				expect.objectContaining({
					onSettled: expect.any(Function),
				}),
			);
		});

		it('does not submit an unchanged quantity', () => {
			render(<CalcMinerItem miner={miner} count={1} />);

			const quantityInput = screen.getByTestId('quantity-uncontrolled-input');

			fireEvent.change(quantityInput, {
				target: {value: '1'},
			});

			fireEvent.blur(quantityInput);

			expect(setMiner).not.toHaveBeenCalled();
		});

		it('does not submit changes while updating', () => {
			mockedUseCalculator.mockReturnValue(
				createCalculatorResult({setMiner, isUpdating: true}),
			);

			render(<CalcMinerItem miner={miner} count={1} />);

			const quantityInput = screen.getByTestId('quantity-uncontrolled-input');

			fireEvent.change(quantityInput, {
				target: {value: '3'},
			});

			fireEvent.blur(quantityInput);

			expect(setMiner).not.toHaveBeenCalled();
		});

		it('limits quantity to 10000', () => {
			render(<CalcMinerItem miner={miner} count={1} />);

			const quantityInput = screen.getByTestId('quantity-uncontrolled-input');

			fireEvent.change(quantityInput, {
				target: {value: '10001'},
			});

			fireEvent.blur(quantityInput);

			expect(setMiner).toHaveBeenCalledTimes(1);
			expect(setMiner).toHaveBeenCalledWith(
				{
					minerId: miner.id,
					quantity: 10000,
				},
				expect.objectContaining({
					onSettled: expect.any(Function),
				}),
			);
		});

		it('does not submit another change while the previous request is pending', () => {
			render(<CalcMinerItem miner={miner} count={1} />);

			const quantityInput = screen.getByTestId('quantity-uncontrolled-input');

			fireEvent.change(quantityInput, {
				target: {value: '3'},
			});

			fireEvent.blur(quantityInput);

			expect(setMiner).toHaveBeenCalledTimes(1);

			fireEvent.change(quantityInput, {
				target: {value: '5'},
			});
			fireEvent.blur(quantityInput);

			expect(setMiner).toHaveBeenCalledTimes(1);
		});
	});

	describe('Removing a miner', () => {
		let user: ReturnType<typeof userEvent.setup>;

		beforeEach(() => {
			user = userEvent.setup();
		});

		it('opens the removal confirmation modal', async () => {
			render(<CalcMinerItem miner={miner} count={1} />);

			await user.click(screen.getByTestId('delete-button'));

			expect(screen.getByText('Удалить товар?')).toBeInTheDocument();
			expect(screen.getByTestId('modal')).toBeInTheDocument();
			expect(screen.getByTestId('confirm-delete-button')).toBeInTheDocument();
		});

		it('closes the modal when removal is cancelled', async () => {
			render(<CalcMinerItem miner={miner} count={1} />);

			await user.click(screen.getByTestId('delete-button'));

			await user.click(screen.getByTestId('modal-close-button'));

			expect(screen.queryByTestId('modal')).not.toBeInTheDocument();
		});

		it('submits miner removal after confirmation', async () => {
			render(<CalcMinerItem miner={miner} count={1} />);

			await user.click(screen.getByTestId('delete-button'));

			await user.click(screen.getByTestId('confirm-delete-button'));

			expect(setMiner).toHaveBeenCalledWith(
				{
					minerId: miner.id,
					quantity: 0,
				},
				expect.objectContaining({
					onSuccess: expect.any(Function),
				}),
			);
		});

		it('closes the modal after successful removal', async () => {
			render(<CalcMinerItem miner={miner} count={1} />);

			await user.click(screen.getByTestId('delete-button'));
			await user.click(screen.getByTestId('confirm-delete-button'));

			const [, options] = setMiner.mock.calls[0];

			expect(screen.getByTestId('modal')).toBeInTheDocument();

			act(() => {
				options.onSuccess();
			});

			expect(screen.queryByTestId('modal')).not.toBeInTheDocument();
		});

		it('disables quantity and removal buttons while updating', () => {
			mockedUseCalculator.mockReturnValue(
				createCalculatorResult({setMiner, isUpdating: true}),
			);

			render(<CalcMinerItem miner={miner} count={1} />);

			expect(screen.getByTestId('delete-button')).toBeDisabled();

			expect(screen.getByTestId('quantity-uncontrolled-input')).toBeDisabled();
		});
	});
});
