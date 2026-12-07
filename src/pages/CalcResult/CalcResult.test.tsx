import {render, screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {QueryClient} from '@tanstack/react-query';
import {useRouter} from 'next/navigation';
import {useAppSelector} from '@/hooks/redux';
import {useCalculator, useCalculations} from '@/hooks/useCalculator/useCalculator';
import {useAddCalculatorToCart} from '@/hooks/useCart/useCart';
import {getCalcElectricityPrice, getCommissionPercent} from '@/store/calc/selectors';
import type {Calculation} from '@/types/calc';
import {ROUTER_PATHS} from '@/types/enums';
import {createCalculatorResult} from '__tests__/factories/calculator';
import {createMutationResult, createQueryResult} from '__tests__/factories/query';
import {createRouterResult} from '__tests__/factories/router';
import {mockMiners} from '__tests__/fixtures/miners';
import CalcResult from './CalcResult';

jest.mock('next/navigation', () => ({useRouter: jest.fn()}));
jest.mock('@/hooks/redux', () => ({useAppSelector: jest.fn()}));
jest.mock('@/hooks/useCalculator/useCalculator', () => ({
	useCalculator: jest.fn(),
	useCalculations: jest.fn(),
}));
jest.mock('@/hooks/useCart/useCart', () => ({
	useAddCalculatorToCart: jest.fn(),
}));
jest.mock('@/components', () => ({
	CalcMinerItem: ({miner, count, calculation}: {
		miner: {name: string};
		count: number;
		calculation: Calculation;
	}) => <div>{miner.name} x{count}: {calculation.profit}</div>,
	ErrorMessage: () => <div role="alert">Ошибка</div>,
}));
jest.mock('@/components/ui', () => ({
	...jest.requireActual('@/components/ui'),
	Spinner: () => <div data-testid="spinner" />,
}));

const mockedUseRouter = jest.mocked(useRouter);
const mockedUseAppSelector = jest.mocked(useAppSelector);
const mockedUseCalculator = jest.mocked(useCalculator);
const mockedUseCalculations = jest.mocked(useCalculations);
const mockedUseAddToCart = jest.mocked(useAddCalculatorToCart);
const selection = [
	{miner: mockMiners[0], quantity: 2},
	{miner: mockMiners[1], quantity: 1},
];
const calculation: Calculation = {
	minerId: mockMiners[0].id,
	count: 2,
	days: 1,
	income: 120,
	electricityCost: 20,
	profit: 100,
	rublePrice: 90,
	dataUpdatedAt: '2025-01-01T00:00:00.000Z',
	stale: false,
	dailyCoinProfit: {single: null, ltc: null, doge: null},
};

describe('CalcResult', () => {
	const router = createRouterResult();
	const mutate = jest.fn<ReturnType<ReturnType<typeof useAddCalculatorToCart>['mutate']>, Parameters<ReturnType<typeof useAddCalculatorToCart>['mutate']>>();

	beforeEach(() => {
		mockedUseRouter.mockReturnValue(router);
		mockedUseAppSelector.mockImplementation(selector => {
			if (selector === getCalcElectricityPrice) return 5;
			if (selector === getCommissionPercent) return 3;
			return undefined;
		});
		mockedUseCalculator.mockReturnValue(createCalculatorResult({calculatorMiners: selection}));
		mockedUseCalculations.mockReturnValue([
			createQueryResult({data: calculation}),
			createQueryResult({data: {
				...calculation, minerId: mockMiners[1].id, count: 1,
				income: 60, electricityCost: 10, profit: 50, stale: true,
			}}),
		]);
		mockedUseAddToCart.mockReturnValue(createMutationResult(mutate));
	});

	it('aggregates results, warns about stale data and updates calculation periods', async () => {
		const user = userEvent.setup();
		render(<CalcResult />);

		expect(mockedUseCalculations).toHaveBeenLastCalledWith([
			{minerId: mockMiners[0].id, count: 2, days: 1, electricityPrice: 5, commissionPercent: 3},
			{minerId: mockMiners[1].id, count: 1, days: 1, electricityPrice: 5, commissionPercent: 3},
		]);
		expect(screen.getByText('Расчёт выполнен по сохранённым рыночным данным.')).toBeInTheDocument();
		expect(screen.getByText('180 ₽')).toBeInTheDocument();
		expect(screen.getByText('30 ₽')).toBeInTheDocument();
		expect(screen.getByText('150 ₽')).toBeInTheDocument();
		expect(screen.getByText(`${mockMiners[0].name} x2: 100`)).toBeInTheDocument();
		expect(screen.getByText(`${mockMiners[1].name} x1: 50`)).toBeInTheDocument();

		await user.click(screen.getByRole('button', {name: 'Неделя'}));
		expect(mockedUseCalculations).toHaveBeenLastCalledWith(
			expect.arrayContaining([expect.objectContaining({minerId: mockMiners[0].id, days: 7})]),
		);
		expect(screen.getByText('₽/неделя')).toBeInTheDocument();
		await user.click(screen.getByRole('button', {name: 'Месяц'}));
		expect(mockedUseCalculations).toHaveBeenLastCalledWith(
			expect.arrayContaining([expect.objectContaining({minerId: mockMiners[1].id, days: 30})]),
		);
	});

	it('adds selected miners to the cart and navigates only on success', async () => {
		const user = userEvent.setup();
		render(<CalcResult />);
		await user.click(screen.getByRole('button', {name: 'Добавить в корзину'}));

		expect(mutate).toHaveBeenCalledWith(
			selection.map(({miner, quantity}) => ({minerId: miner.id, quantity})),
			expect.objectContaining({onSuccess: expect.any(Function)}),
		);
		expect(router.push).not.toHaveBeenCalled();
		const options = mutate.mock.calls[0][1];
		options?.onSuccess?.(
			undefined,
			selection.map(({miner, quantity}) => ({minerId: miner.id, quantity})),
			undefined,
			{client: new QueryClient(), meta: undefined, mutationKey: undefined},
		);
		expect(router.push).toHaveBeenCalledWith(ROUTER_PATHS.CART);
	});

	it('shows loading and errors for selection or calculations', () => {
		mockedUseCalculator.mockReturnValue(createCalculatorResult({minersQuery: {isLoading: true}}));
		mockedUseCalculations.mockReturnValue([]);
		const {rerender} = render(<CalcResult />);
		expect(screen.getByTestId('spinner')).toBeInTheDocument();

		mockedUseCalculator.mockReturnValue(createCalculatorResult({minersQuery: {isError: true}}));
		rerender(<CalcResult />);
		expect(screen.getByRole('alert')).toBeInTheDocument();

		mockedUseCalculator.mockReturnValue(createCalculatorResult({calculatorMiners: selection}));
		mockedUseCalculations.mockReturnValue([createQueryResult<Calculation>({})]);
		rerender(<CalcResult />);
		expect(screen.getByTestId('spinner')).toBeInTheDocument();

		mockedUseCalculations.mockReturnValue([createQueryResult<Calculation>({isError: true})]);
		rerender(<CalcResult />);
		expect(screen.getByRole('alert')).toBeInTheDocument();
	});

	it('disables adding an empty selection or while the mutation is pending', () => {
		mockedUseCalculator.mockReturnValue(createCalculatorResult());
		mockedUseCalculations.mockReturnValue([]);
		const {rerender} = render(<CalcResult />);
		expect(screen.getByRole('button', {name: 'Добавить в корзину'})).toBeDisabled();

		mockedUseCalculator.mockReturnValue(createCalculatorResult({calculatorMiners: selection}));
		mockedUseCalculations.mockReturnValue([
			createQueryResult({data: calculation}),
			createQueryResult({data: {...calculation, minerId: mockMiners[1].id}}),
		]);
		const mutation = createMutationResult<void, Parameters<typeof mutate>[0]>(mutate);
		if (mutation.status !== 'idle') throw new Error('Expected idle mutation');
		mockedUseAddToCart.mockReturnValue({
			...mutation,
			variables: [],
			isIdle: false,
			isPending: true,
			status: 'pending',
		});
		rerender(<CalcResult />);
		expect(within(screen.getByRole('main')).getByText('Ваш приблизительный доход:')).toBeInTheDocument();
		expect(screen.getByRole('button', {name: 'Добавить в корзину'})).toBeDisabled();
	});
});
