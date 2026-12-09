import {act, render, screen} from '@testing-library/react';
import {CalcAddDevicesList} from './CalcAddDevicesList';
import {useMiners} from '@/hooks/useMiners';
import {useCalculator} from '@/hooks/useCalculator';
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

	describe('Рендеринг', () => {
		it('отображает заголовок модального окна', () => {
			render(<CalcAddDevicesList />);

			expect(
				screen.getByText('Выберите устройства для калькулятора'),
			).toBeInTheDocument();
		});

		it('отображает поле поиска', () => {
			render(<CalcAddDevicesList />);

			const search = screen.getByTestId('search-input');

			expect(search).toBeInTheDocument();
		});

		it('отображает кнопку Далее', () => {
			render(<CalcAddDevicesList />);

			const button = screen.getByTestId('next-button');

			expect(button).toBeInTheDocument();
		});

		it('отображает кнопку Очистить', () => {
			render(<CalcAddDevicesList />);

			const button = screen.getByTestId('clear-button');

			expect(button).toBeInTheDocument();
		});
	});

	describe('Состояние загрузки', () => {
		it('отображает Spinner во время загрузки', () => {
			mockedUseMiners.mockReturnValue(
				createMinersResult({
					isLoading: true,
					isSuccess: false,
				}),
			);

			render(<CalcAddDevicesList />);

			const spinner = screen.getByTestId('spinner');

			expect(spinner).toBeInTheDocument();
		});

		it('отображает список устройств при успешной загрузке', () => {
			render(<CalcAddDevicesList />);

			mockMiners.forEach(miner => {
				expect(screen.getByTestId(miner.id)).toBeInTheDocument();
			});
		});

		it('отображает сообщение, если устройства не найдены', () => {
			mockedUseMiners.mockReturnValue(
				createMinersResult({
					data: {
						miners: {
							miners: [],
						},
					},
				}),
			);

			render(<CalcAddDevicesList />);

			expect(screen.getByText('Устройства не найдены')).toBeInTheDocument();
		});

		it('отображает сообщение об ошибке', () => {
			mockedUseMiners.mockReturnValue(
				createMinersResult({
					isError: true,
					isSuccess: false,
				}),
			);

			render(<CalcAddDevicesList />);

			expect(
				screen.getByText(
					'Не удалось загрузить данные. Повторите попытку позже.',
				),
			).toBeInTheDocument();
		});

		it('не отображает Spinner после завершения загрузки', () => {
			render(<CalcAddDevicesList />);

			expect(screen.queryByTestId('spinner')).not.toBeInTheDocument();
		});
	});

	describe('Поиск устройств', () => {
		it('изменяет значение поля поиска', async () => {
			render(<CalcAddDevicesList />);

			const input = screen.getByTestId('search-input');

			await user.type(input, 'antminer');

			expect(input).toHaveValue('antminer');
		});

		it('передаёт поисковый запрос в useMiners', async () => {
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

		it('блокирует поле поиска при ошибке загрузки', () => {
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

	describe('Обработка событий', () => {
		it('вызывает onClose при нажатии Далее', async () => {
			render(<CalcAddDevicesList onClose={onClose} />);

			const button = screen.getByTestId('next-button');

			await user.click(button);

			expect(onClose).toHaveBeenCalledTimes(1);
		});

		it('вызывает onClose при нажатии Далее без переданного обработчика', async () => {
			render(<CalcAddDevicesList />);

			const button = screen.getByTestId('next-button');

			await user.click(button);

			expect(button).toBeInTheDocument();
		});

		it('вызывает clearMiners.mutate при нажатии Очистить', async () => {
			render(<CalcAddDevicesList />);

			const button = screen.getByTestId('clear-button');

			await user.click(button);

			expect(clearMutate).toHaveBeenCalledTimes(1);
		});
	});

	describe('Состояние кнопок', () => {
		it('блокирует кнопки при isUpdating', () => {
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

		it('разблокирует кнопки при isUpdating: false', () => {
			render(<CalcAddDevicesList />);

			const clearButton = screen.getByTestId('clear-button');
			const nextButton = screen.getByTestId('next-button');

			expect(clearButton).not.toBeDisabled();
			expect(nextButton).not.toBeDisabled();
		});
	});
});
