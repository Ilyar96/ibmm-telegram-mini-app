import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {useRouter} from 'next/navigation';
import {useCalculator} from '@/hooks/useCalculator/useCalculator';
import {ROUTER_PATHS} from '@/types/enums';
import {createCalculatorResult} from '__tests__/factories/calculator';
import {createRouterResult} from '__tests__/factories/router';
import {mockMiners} from '__tests__/fixtures/miners';
import Calc from './Calc';

jest.mock('next/navigation', () => ({useRouter: jest.fn()}));
jest.mock('@/hooks/useCalculator/useCalculator', () => ({
	useCalculator: jest.fn(),
}));
jest.mock('@/components', () => ({
	CalcFilters: () => <div data-testid="filters" />,
	CalcMinerItem: ({miner, count}: {miner: {name: string}; count: number}) => (
		<div>{miner.name} x{count}</div>
	),
	ErrorMessage: () => <div role="alert">Ошибка</div>,
}));
jest.mock('@/components/ui', () => ({
	...jest.requireActual('@/components/ui'),
	Spinner: () => <div data-testid="spinner" />,
}));

const mockedUseCalculator = jest.mocked(useCalculator);
const mockedUseRouter = jest.mocked(useRouter);

describe('Calc', () => {
	const router = createRouterResult();

	beforeEach(() => {
		mockedUseRouter.mockReturnValue(router);
		mockedUseCalculator.mockReturnValue(createCalculatorResult());
	});

	it('shows selected miners and navigates to the result', async () => {
		const user = userEvent.setup();
		mockedUseCalculator.mockReturnValue(createCalculatorResult({
			calculatorMiners: [{miner: mockMiners[0], quantity: 2}],
		}));
		render(<Calc />);

		expect(screen.getByTestId('filters')).toBeInTheDocument();
		expect(screen.getByText(`${mockMiners[0].name} x2`)).toBeInTheDocument();
		await user.click(screen.getByRole('button', {name: 'Рассчитать'}));
		expect(router.push).toHaveBeenCalledWith(ROUTER_PATHS.CALC_RESULT);
	});

	it('disables calculation for an empty selection or an update in progress', () => {
		const {rerender} = render(<Calc />);
		expect(screen.getByRole('button', {name: 'Рассчитать'})).toBeDisabled();

		mockedUseCalculator.mockReturnValue(createCalculatorResult({
			calculatorMiners: [{miner: mockMiners[0], quantity: 1}],
			isUpdating: true,
		}));
		rerender(<Calc />);
		expect(screen.getByRole('button', {name: 'Рассчитать'})).toBeDisabled();
	});

	it('shows loading and error states', () => {
		mockedUseCalculator.mockReturnValue(createCalculatorResult({
			minersQuery: {isLoading: true},
		}));
		const {rerender} = render(<Calc />);
		expect(screen.getByTestId('spinner')).toBeInTheDocument();

		mockedUseCalculator.mockReturnValue(createCalculatorResult({
			minersQuery: {isError: true},
		}));
		rerender(<Calc />);
		expect(screen.getByRole('alert')).toBeInTheDocument();
		expect(screen.getByRole('button', {name: 'Рассчитать'})).toBeDisabled();
	});
});
