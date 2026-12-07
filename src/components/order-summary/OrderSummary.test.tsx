import {render, screen} from '@testing-library/react';
import {OrderSummary} from './OrderSummary';
import {mockMiners} from '__tests__/fixtures/miners';
import {createCartResult} from '__tests__/factories/cart';
import {useCart} from '@/hooks/useCart/useCart';

jest.mock('@/hooks/useCart', () => ({
	useCart: jest.fn(),
}));

const mockedUseCart = jest.mocked(useCart);

describe('OrderSummary', () => {
	it('renders order items and total price', () => {
		const miner = mockMiners[0];
		mockedUseCart.mockReturnValue(
			createCartResult({
				cart: [{miner, quantity: 2}],
			}),
		);

		render(<OrderSummary />);

		expect(screen.getByRole('heading', {name: 'Заказ'})).toBeInTheDocument();
		expect(
			screen.getByText(`${miner.manufacturer} ${miner.modelName}`),
		).toBeInTheDocument();
		expect(screen.getAllByText('70 000 ₽')).toHaveLength(2);
	});
});
