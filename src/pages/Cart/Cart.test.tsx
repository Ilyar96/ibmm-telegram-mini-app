import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {useRouter} from 'next/navigation';
import {useCart} from '@/hooks/useCart/useCart';
import {ROUTER_PATHS} from '@/types/enums';
import {createCartResult} from '__tests__/factories/cart';
import {createRouterResult} from '__tests__/factories/router';
import {mockMiners} from '__tests__/fixtures/miners';
import CartPage from './Cart';

jest.mock('next/navigation', () => ({useRouter: jest.fn()}));
jest.mock('@/hooks/useCart/useCart', () => ({useCart: jest.fn()}));
jest.mock('@/components', () => ({
	CartItem: ({miner, quantity}: {miner: {name: string}; quantity: number}) => (
		<div>{miner.name} x{quantity}</div>
	),
	CartItemSkeleton: () => <div data-testid="cart-skeleton" />,
}));

const mockedUseCart = jest.mocked(useCart);
const mockedUseRouter = jest.mocked(useRouter);

describe('CartPage', () => {
	const router = createRouterResult();

	beforeEach(() => {
		mockedUseRouter.mockReturnValue(router);
		mockedUseCart.mockReturnValue(createCartResult());
	});

	it('renders cart items and the total, and opens checkout', async () => {
		const user = userEvent.setup();
		mockedUseCart.mockReturnValue(createCartResult({
			cart: [{miner: mockMiners[0], quantity: 2}],
		}));
		render(<CartPage />);

		expect(screen.getByText(`${mockMiners[0].name} x2`)).toBeInTheDocument();
		expect(screen.getByText('70 000 ₽')).toBeInTheDocument();
		await user.click(screen.getByRole('button', {name: 'Перейти к оформлению заказа'}));
		expect(router.push).toHaveBeenCalledWith(ROUTER_PATHS.CHECKOUT);
	});

	it('renders the total without floating-point artifacts', () => {
		mockedUseCart.mockReturnValue(createCartResult({
			cart: [
				{miner: {price: 236840.07}},
				{miner: {price: 320000}},
				{miner: {price: 105000}},
			],
		}));
		render(<CartPage />);

		expect(screen.getByText('661 840.07 ₽')).toBeInTheDocument();
	});

	it('offers a return when the cart is empty', async () => {
		const user = userEvent.setup();
		render(<CartPage />);

		expect(screen.getByText('Корзина пуста')).toBeInTheDocument();
		expect(screen.queryByText('Общая сумма:')).not.toBeInTheDocument();
		await user.click(screen.getByRole('button', {name: 'Назад'}));
		expect(router.back).toHaveBeenCalledTimes(1);
	});

	it('shows skeletons while the cart is loading', () => {
		mockedUseCart.mockReturnValue(createCartResult({cartQuery: {isLoading: true}}));
		render(<CartPage />);

		expect(screen.getAllByTestId('cart-skeleton')).toHaveLength(2);
		expect(screen.queryByText('Корзина пуста')).not.toBeInTheDocument();
	});
});
