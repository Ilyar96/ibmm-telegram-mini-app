import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {MinerCard} from './MinerCard';
import {mockMiners} from '__tests__/fixtures/miners';
import {createCartResult} from '__tests__/factories/cart';
import {useCart} from '@/hooks/useCart/useCart';

jest.mock('@/hooks/useCart', () => ({
	useCart: jest.fn(),
}));

const mockedUseCart = jest.mocked(useCart);

describe('MinerCard', () => {
	const miner = mockMiners[0];
	const mutate = jest.fn();

	beforeEach(() => {
		mockedUseCart.mockReturnValue(createCartResult({setCartItem: {mutate}}));
	});

	it('renders the miner name, price and specifications', () => {
		render(<MinerCard miner={miner} quantity={0} />);

		expect(
			screen.getByText('Bitmain Antminer L3+ 504 MH/s'),
		).toBeInTheDocument();
		expect(screen.getByText('35 000 ₽')).toBeInTheDocument();
		expect(screen.getByText('DOGE+LTC')).toBeInTheDocument();
		expect(screen.getByText('504 MH/s')).toBeInTheDocument();
	});

	it('adds the miner to the cart when ordered', async () => {
		const user = userEvent.setup();
		render(<MinerCard miner={miner} quantity={0} />);

		await user.click(screen.getByRole('button', {name: 'Заказать'}));

		expect(mutate).toHaveBeenCalledWith({minerId: miner.id, quantity: 1});
	});

	it('shows quantity controls and updates the cart quantity', async () => {
		const user = userEvent.setup();
		render(<MinerCard miner={miner} quantity={2} />);

		expect(screen.getByTestId('quantity-wrapper')).toBeInTheDocument();
		await user.click(screen.getByTestId('quantity-plus-button'));
		await user.click(screen.getByTestId('quantity-minus-button'));

		expect(mutate).toHaveBeenNthCalledWith(1, {
			minerId: miner.id,
			quantity: 3,
		});
		expect(mutate).toHaveBeenNthCalledWith(2, {
			minerId: miner.id,
			quantity: 1,
		});
	});
});
