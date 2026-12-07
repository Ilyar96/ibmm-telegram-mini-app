import {render, screen} from '@testing-library/react';
import {CalcAddDevicesListItem} from './CalcAddDevicesListItem';
import {mockMiners} from '__tests__/fixtures/miners';
import {useCalculator} from '@/hooks/useCalculator/useCalculator';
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

	describe('Rendering', () => {
		it('renders the device name', () => {
			render(<CalcAddDevicesListItem miner={miner} />);

			expect(screen.getByText(miner.name)).toBeInTheDocument();
		});

		it('shows the add indicator for an unselected device', () => {
			render(<CalcAddDevicesListItem miner={miner} />);

			const button = screen.getByRole('button');

			expect(button).toHaveTextContent('+');
			expect(button).not.toHaveClass('calc-add-devices-list-item--selected');
		});

		it('shows the selected indicator and class for a selected device', () => {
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

	describe('Event handling', () => {
		let user: ReturnType<typeof userEvent.setup>;

		beforeEach(() => {
			user = userEvent.setup();
		});

		it('adds an unselected device when clicked', async () => {
			render(<CalcAddDevicesListItem miner={miner} />);

			const button = screen.getByRole('button');

			await user.click(button);

			expect(setMiner).toHaveBeenCalledTimes(1);
			expect(setMiner).toHaveBeenCalledWith({
				minerId: miner.id,
				quantity: 1,
			});
		});

		it('removes a selected device when clicked', async () => {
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

	describe('Button state', () => {
		it('disables the button while updating', () => {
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
			['loading', {isLoading: true, isError: false}],
			['error', {isLoading: false, isError: true}],
		])('disables the button when minersQuery is %s', (_, minersQuery) => {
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
