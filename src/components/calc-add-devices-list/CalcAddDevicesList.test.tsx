import {act, render, screen} from '@testing-library/react';
import {CalcAddDevicesList} from './CalcAddDevicesList';
import {useMiners} from '@/hooks/useMiners/useMiners';
import {useCalculator} from '@/hooks/useCalculator/useCalculator';
import {mockMiners} from '__tests__/fixtures/miners';
import userEvent from '@testing-library/user-event';
import {Miner} from '@/types/miner';
import {createMinersResult} from '__tests__/factories/miners';
import {createCalculatorResult} from '__tests__/factories/calculator';

jest.mock('@/hooks/useMiners', () => ({
	useMiners: jest.fn(),
}));

jest.mock('@/hooks/useCalculator', () => ({
	useCalculator: jest.fn(),
}));

jest.mock('../calc-add-devices-list-item/CalcAddDevicesListItem', () => ({
	CalcAddDevicesListItem: ({miner}: {miner: Miner}) => (
		<div data-testid={miner.id}>{miner.name}</div>
	),
}));

const mockedUseMiners = jest.mocked(useMiners);
const mockedUseCalculator = jest.mocked(useCalculator);

describe('CalcAddDevicesList', () => {
	const clearMutate = jest.fn();
	const onClose = jest.fn();
	let user: ReturnType<typeof userEvent.setup>;

	beforeEach(() => {
		user = userEvent.setup();
		jest.clearAllMocks();

		mockedUseMiners.mockReturnValue(createMinersResult());

		mockedUseCalculator.mockReturnValue(
			createCalculatorResult({
				clearMutate,
			}),
		);
	});

	afterEach(() => {
		jest.useRealTimers();
	});

	describe('Rendering', () => {
		it('renders the modal title', () => {
			render(<CalcAddDevicesList />);

			expect(
				screen.getByText('Выберите устройства для калькулятора'),
			).toBeInTheDocument();
		});

		it('renders the search field', () => {
			render(<CalcAddDevicesList />);

			const search = screen.getByTestId('search-input');

			expect(search).toBeInTheDocument();
		});

		it('renders the next button', () => {
			render(<CalcAddDevicesList />);

			const button = screen.getByTestId('next-button');

			expect(button).toBeInTheDocument();
		});

		it('renders the clear button', () => {
			render(<CalcAddDevicesList />);

			const button = screen.getByTestId('clear-button');

			expect(button).toBeInTheDocument();
		});
	});

	describe('Loading state', () => {
		it('renders the spinner while loading', () => {
			mockedUseMiners.mockReturnValue(
				createMinersResult({
					isLoading: true,
				}),
			);

			render(<CalcAddDevicesList />);

			const spinner = screen.getByTestId('spinner');

			expect(spinner).toBeInTheDocument();
		});

		it('renders the devices after loading', () => {
			render(<CalcAddDevicesList />);

			mockMiners.forEach(miner => {
				expect(screen.getByTestId(miner.id)).toBeInTheDocument();
			});
		});

		it('shows a message when no devices are found', () => {
			mockedUseMiners.mockReturnValue(
				createMinersResult({
					mockMiners: [],
				}),
			);

			render(<CalcAddDevicesList />);

			expect(screen.getByText('Устройства не найдены')).toBeInTheDocument();
		});

		it('shows an error message', () => {
			mockedUseMiners.mockReturnValue(
				createMinersResult({
					isError: true,
				}),
			);

			render(<CalcAddDevicesList />);

			expect(
				screen.getByText(
					'Не удалось загрузить данные. Повторите попытку позже.',
				),
			).toBeInTheDocument();
		});

		it('hides the spinner after loading', () => {
			render(<CalcAddDevicesList />);

			expect(screen.queryByTestId('spinner')).not.toBeInTheDocument();
		});
	});

	describe('Device search', () => {
		it('updates the search field', async () => {
			render(<CalcAddDevicesList />);

			const input = screen.getByTestId('search-input');

			await user.type(input, 'antminer');

			expect(input).toHaveValue('antminer');
		});

		it('passes the search query to useMiners', async () => {
			jest.useFakeTimers();
			user = userEvent.setup({advanceTimers: jest.advanceTimersByTime});

			render(<CalcAddDevicesList />);

			const input = screen.getByTestId('search-input');

			await user.type(input, 'antminer');

			expect(mockedUseMiners).toHaveBeenCalledWith({
				search: '',
			});

			await act(async () => {
				jest.advanceTimersByTime(300);
			});

			expect(mockedUseMiners).toHaveBeenLastCalledWith({
				search: 'antminer',
			});
		});

		it('disables search when loading fails', () => {
			mockedUseMiners.mockReturnValue(
				createMinersResult({
					isError: true,
				}),
			);

			render(<CalcAddDevicesList />);

			const input = screen.getByTestId('search-input');

			expect(input).toBeDisabled();
		});
	});

	describe('Event handling', () => {
		it('calls onClose when next is clicked', async () => {
			render(<CalcAddDevicesList onClose={onClose} />);

			const button = screen.getByTestId('next-button');

			await user.click(button);

			expect(onClose).toHaveBeenCalledTimes(1);
		});

		it('handles clicking next without an onClose handler', async () => {
			render(<CalcAddDevicesList />);

			const button = screen.getByTestId('next-button');

			await user.click(button);

			expect(button).toBeInTheDocument();
		});

		it('calls clearMiners.mutate when clear is clicked', async () => {
			render(<CalcAddDevicesList />);

			const button = screen.getByTestId('clear-button');

			await user.click(button);

			expect(clearMutate).toHaveBeenCalledTimes(1);
		});
	});

	describe('Button state', () => {
		it('disables buttons while updating', () => {
			mockedUseCalculator.mockReturnValue(
				createCalculatorResult({
					isUpdating: true,
				}),
			);
			render(<CalcAddDevicesList />);

			const clearButton = screen.getByTestId('clear-button');
			const nextButton = screen.getByTestId('next-button');

			expect(clearButton).toBeDisabled();
			expect(nextButton).toBeDisabled();
		});

		it('enables buttons when not updating', () => {
			render(<CalcAddDevicesList />);

			const clearButton = screen.getByTestId('clear-button');
			const nextButton = screen.getByTestId('next-button');

			expect(clearButton).not.toBeDisabled();
			expect(nextButton).not.toBeDisabled();
		});
	});
});
