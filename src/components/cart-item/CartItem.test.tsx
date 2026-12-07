import {fireEvent, render, screen} from '@testing-library/react';
import {CartItem} from './CartItem';
import {useCart} from '@/hooks/useCart/useCart';
import {createCartResult} from '__tests__/factories/cart';
import {mockMiners} from '__tests__/fixtures/miners';
import {REMOVE_ITEM_FROM_CART_TEXT} from '@/const';
import '../ui/quantity/quantity.css';
import userEvent, {UserEvent} from '@testing-library/user-event';

jest.mock('@/hooks/useCart', () => ({
	useCart: jest.fn(),
}));

const mockedUseCart = jest.mocked(useCart);

describe('CartItem', () => {
	let user: UserEvent;
	const miner = mockMiners[0];
	const setCartItem = {
		mutate: jest.fn(),
	};

	const renderComponent = (quantity = 2) =>
		render(<CartItem miner={miner} quantity={quantity} />);

	beforeEach(() => {
		user = userEvent.setup();
		setCartItem.mutate.mockClear();

		mockedUseCart.mockReturnValue(createCartResult({setCartItem}));
	});

	describe('Rendering', () => {
		it('renders fractional line totals without floating-point artifacts', () => {
			render(<CartItem miner={{...miner, price: 236840.07}} quantity={3} />);

			expect(screen.getByTestId('cart-item-price')).toHaveTextContent(
				'236 840.07 ₽ / 710 520.21 ₽',
			);
		});

		it('renders miner information', () => {
			renderComponent(2);

			expect(
				screen.getByText(`${miner.manufacturer} ${miner.modelName}`),
			).toBeInTheDocument();
			expect(screen.getByText('Хэшрейт:')).toBeInTheDocument();
			expect(
				screen.getByText(miner.formattedModelHashrate),
			).toBeInTheDocument();
			expect(screen.getByTestId('cart-item-price')).toHaveTextContent(
				'35 000 ₽ / 70 000 ₽',
			);
			expect(screen.getByTestId('quantity-controlled-input')).toHaveValue(2);
		});

		it('renders only the unit price for quantity 1', () => {
			renderComponent(1);

			const price = screen.getByTestId('cart-item-price');

			expect(price).toHaveTextContent('35 000 ₽');
			expect(price).not.toHaveTextContent('/');
		});

		it('renders the total price for quantities above 1', () => {
			renderComponent(2);

			expect(screen.getByTestId('cart-item-price')).toHaveTextContent(
				'35 000 ₽ / 70 000 ₽',
			);
		});
	});

	describe('Changing quantity', () => {
		it('increases the item quantity by 1', async () => {
			renderComponent(2);

			await user.click(screen.getByTestId('quantity-plus-button'));

			expect(setCartItem.mutate).toHaveBeenCalledWith({
				minerId: miner.id,
				quantity: 3,
			});
		});

		it('decreases the item quantity by 1', async () => {
			renderComponent(2);

			await user.click(screen.getByTestId('quantity-minus-button'));

			expect(setCartItem.mutate).toHaveBeenCalledWith({
				minerId: miner.id,
				quantity: 1,
			});
		});

		it('does not decrease quantity below 1', async () => {
			renderComponent(1);

			const decreaseButton = screen.getByTestId('quantity-minus-button');

			expect(decreaseButton).toBeDisabled();
			await user.click(decreaseButton);
			expect(setCartItem.mutate).not.toHaveBeenCalled();
		});

		it('submits a manually changed quantity', async () => {
			renderComponent(2);

			const quantityInput = screen.getByTestId('quantity-controlled-input');
			fireEvent.change(quantityInput, {target: {value: '4'}});

			expect(setCartItem.mutate).toHaveBeenLastCalledWith({
				minerId: miner.id,
				quantity: 4,
			});
		});
	});

	describe('Removing an item', () => {
		it('opens the removal confirmation modal', async () => {
			renderComponent();

			await user.click(screen.getByTestId('delete-button'));

			expect(screen.getByTestId('modal')).toBeInTheDocument();
			expect(screen.getByRole('dialog')).toHaveAccessibleName('Удалить товар');
			expect(screen.getByText(REMOVE_ITEM_FROM_CART_TEXT)).toBeInTheDocument();
			expect(screen.getByTestId('confirm-delete-button')).toBeInTheDocument();
		});

		it('closes the modal with the close button', async () => {
			renderComponent();

			await user.click(screen.getByTestId('delete-button'));
			await user.click(screen.getByTestId('modal-close-button'));

			expect(screen.queryByTestId('modal')).not.toBeInTheDocument();
			expect(setCartItem.mutate).not.toHaveBeenCalled();
		});

		it('removes the item after confirmation', async () => {
			renderComponent();

			await user.click(screen.getByTestId('delete-button'));
			await user.click(screen.getByTestId('confirm-delete-button'));

			expect(setCartItem.mutate).toHaveBeenCalledWith({
				minerId: miner.id,
				quantity: 0,
			});
		});
	});
});
