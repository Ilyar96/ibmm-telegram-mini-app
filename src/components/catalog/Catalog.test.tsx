import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {Catalog} from './Catalog';
import {useAppSelector} from '@/hooks/redux';
import {useMiners} from '@/hooks/useMiners/useMiners';
import {useCart} from '@/hooks/useCart/useCart';
import {useInView} from 'react-intersection-observer';
import {
	getFilterManufacturer,
	getFilterSearch,
	getFilterSortColumn,
	getFilterSortDirection,
} from '@/store/catalogFilters/selectors';
import {mockMiners} from '__tests__/fixtures/miners';
import {createInfiniteMinersResult} from '__tests__/factories/miners';
import {createCartResult} from '__tests__/factories/cart';
import {createRouterResult} from '__tests__/factories/router';
import {useRouter} from 'next/navigation';

jest.mock('@/hooks/redux', () => ({
	useAppSelector: jest.fn(),
}));

jest.mock('@/hooks/useMiners', () => ({
	useMiners: jest.fn(),
}));

jest.mock('@/hooks/useCart', () => ({
	useCart: jest.fn(),
}));

jest.mock('use-debounce', () => ({
	useDebounce: (value: unknown) => [value],
}));

jest.mock('react-intersection-observer', () => ({
	useInView: jest.fn(),
}));

jest.mock('next/navigation', () => ({
	useRouter: jest.fn(),
}));

jest.mock('@/components', () => ({
	CatalogFilters: () => <div data-testid="catalog-filters" />,
	MinerCard: ({
		miner,
		quantity,
	}: {
		miner: {id: string; name: string};
		quantity: number;
	}) => (
		<div data-testid={`miner-${miner.id}`}>
			{miner.name} x{quantity}
		</div>
	),
}));

jest.mock('../miner-card/MinerCardSkeleton', () => ({
	MinerCardSkeleton: () => <div data-testid="miner-skeleton" />,
}));

const mockedUseAppSelector = jest.mocked(useAppSelector);
const mockedUseMiners = jest.mocked(useMiners);
const mockedUseCart = jest.mocked(useCart);
const mockedUseInView = jest.mocked(useInView);
const mockedUseRouter = jest.mocked(useRouter);

describe('Catalog', () => {
	const router = createRouterResult();
	const refetch = jest.fn();
	const fetchNextPage = jest.fn();

	beforeEach(() => {
		jest.clearAllMocks();
		mockedUseRouter.mockReturnValue(router);
		mockedUseAppSelector.mockImplementation(selector => {
			if (selector === getFilterSearch) return '';
			if (selector === getFilterManufacturer) return '';
			if (selector === getFilterSortColumn) return 'name';
			if (selector === getFilterSortDirection) return 'ascending';
			return undefined;
		});
		const ref = jest.fn();
		mockedUseInView.mockReturnValue(
			Object.assign(
				[ref, false, undefined] as [typeof ref, boolean, undefined],
				{ref, inView: false, entry: undefined},
			),
		);
		mockedUseCart.mockReturnValue(createCartResult());
		mockedUseMiners.mockReturnValue(
			createInfiniteMinersResult({
				mockMiners,
				fetchNextPage,
				refetch,
			}),
		);
	});

	it('renders filters and miners with cart quantities', () => {
		mockedUseCart.mockReturnValue(
			createCartResult({
				cart: [{miner: mockMiners[0], quantity: 3}],
			}),
		);
		render(<Catalog isCalc={false} />);

		expect(screen.getByTestId('catalog-filters')).toBeInTheDocument();
		expect(screen.getByTestId(`miner-${mockMiners[0].id}`)).toHaveTextContent(
			'x3',
		);
		expect(screen.getByTestId(`miner-${mockMiners[1].id}`)).toHaveTextContent(
			'x0',
		);
	});

	it('shows loading skeletons', () => {
		mockedUseMiners.mockReturnValue(
			createInfiniteMinersResult({isLoading: true}),
		);
		render(<Catalog isCalc={false} />);
		expect(screen.getAllByTestId('miner-skeleton')).toHaveLength(12);
	});

	it('shows empty and initial error states', () => {
		mockedUseMiners.mockReturnValue(
			createInfiniteMinersResult({mockMiners: []}),
		);
		const {rerender} = render(<Catalog isCalc={false} />);
		expect(
			screen.getByText('Не удалось найти товары по вашим параметрам'),
		).toBeInTheDocument();

		mockedUseMiners.mockReturnValue(
			createInfiniteMinersResult({isError: true}),
		);
		rerender(<Catalog isCalc={false} />);
		expect(screen.getByRole('alert')).toHaveTextContent(
			'Не удалось загрузить данные',
		);
	});

	it('retries loading after an error', async () => {
		const user = userEvent.setup();
		mockedUseMiners.mockReturnValue(
			createInfiniteMinersResult({
				isError: true,
				refetch,
			}),
		);
		render(<Catalog isCalc={false} />);

		await user.click(screen.getByRole('button', {name: 'Повторить'}));
		expect(refetch).toHaveBeenCalledTimes(1);
	});

	it('fetches the next page when the sentinel is in view', () => {
		const ref = jest.fn();
		mockedUseInView.mockReturnValue(
			Object.assign(
				[ref, true, undefined] as [typeof ref, boolean, undefined],
				{ref, inView: true, entry: undefined},
			),
		);
		mockedUseMiners.mockReturnValue(
			createInfiniteMinersResult({
				hasNextPage: true,
				fetchNextPage,
			}),
		);

		render(<Catalog isCalc={false} />);

		expect(fetchNextPage).toHaveBeenCalledTimes(1);
	});

	it('navigates back in calc mode and to cart in normal mode', async () => {
		const user = userEvent.setup();
		const {rerender} = render(<Catalog isCalc />);
		await user.click(screen.getByRole('button', {name: 'Далее'}));
		expect(router.back).toHaveBeenCalledTimes(1);

		mockedUseCart.mockReturnValue(createCartResult({totalCount: 1}));
		rerender(<Catalog isCalc={false} />);
		const cartButton = screen.getByRole('button', {name: 'Перейти в корзину'});
		await user.click(cartButton);
		expect(router.push).toHaveBeenCalledWith('/cart');
	});
});
