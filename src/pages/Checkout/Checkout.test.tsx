import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {useRouter} from 'next/navigation';
import {useAppDispatch} from '@/hooks/redux';
import {useCart} from '@/hooks/useCart/useCart';
import {useOrder} from '@/hooks/useOrder/useOrder';
import {resetCheckoutForm} from '@/store/order/order';
import {ROUTER_PATHS} from '@/types/enums';
import type {SubmitOrderMutation, SubmitOrderMutationVariables} from '@/types/generated/graphql';
import {createCartResult} from '__tests__/factories/cart';
import {createMutationResult} from '__tests__/factories/query';
import {createRouterResult} from '__tests__/factories/router';
import CheckoutPage from './Checkout';

jest.mock('next/navigation', () => ({useRouter: jest.fn()}));
jest.mock('@/hooks/redux', () => ({useAppDispatch: jest.fn()}));
jest.mock('@/hooks/useCart/useCart', () => ({useCart: jest.fn()}));
jest.mock('@/hooks/useOrder/useOrder', () => ({useOrder: jest.fn()}));
jest.mock('@/components', () => ({
	OrderSummary: () => <div>Состав заказа</div>,
	OrderInfo: () => <div>Заказ оформлен</div>,
	CheckoutForm: ({submitOrder}: {submitOrder: () => void}) => (
		<form id="order-form" onSubmit={event => {
			event.preventDefault();
			submitOrder();
		}} />
	),
}));

const mockedUseRouter = jest.mocked(useRouter);
const mockedUseAppDispatch = jest.mocked(useAppDispatch);
const mockedUseCart = jest.mocked(useCart);
const mockedUseOrder = jest.mocked(useOrder);

describe('CheckoutPage', () => {
	const router = createRouterResult();
	const dispatch = jest.fn();
	const mutateAsync = jest.fn();
	const idleOrder = () => {
		const result = createMutationResult<SubmitOrderMutation, SubmitOrderMutationVariables>();
		if (result.status !== 'idle') throw new Error('Expected idle mutation');
		return {...result, mutateAsync};
	};

	beforeEach(() => {
		mockedUseRouter.mockReturnValue(router);
		mockedUseAppDispatch.mockReturnValue(dispatch);
		mockedUseCart.mockReturnValue(createCartResult({cart: [{quantity: 1}]}));
		mockedUseOrder.mockReturnValue(idleOrder());
	});

	it('resets the form, submits through the form, and allows cancellation', async () => {
		const user = userEvent.setup();
		render(<CheckoutPage />);

		expect(dispatch).toHaveBeenCalledWith(resetCheckoutForm());
		expect(screen.getByText('Состав заказа')).toBeInTheDocument();
		await user.click(screen.getByRole('button', {name: 'Оформить заказ'}));
		expect(mutateAsync).toHaveBeenCalledTimes(1);
		await user.click(screen.getByRole('button', {name: 'Отмена'}));
		expect(router.back).toHaveBeenCalledTimes(1);
	});

	it('redirects an empty cart only after its data loads', () => {
		mockedUseCart.mockReturnValue(createCartResult({cartQuery: {isLoading: true}}));
		const {rerender} = render(<CheckoutPage />);
		expect(router.replace).not.toHaveBeenCalled();

		mockedUseCart.mockReturnValue(createCartResult({cart: []}));
		rerender(<CheckoutPage />);
		expect(router.replace).toHaveBeenCalledWith(ROUTER_PATHS.HOME);
		expect(screen.queryByText('Состав заказа')).not.toBeInTheDocument();
	});

	it('keeps the form visible and disables submission while ordering', () => {
		mockedUseCart.mockReturnValue(createCartResult({cart: []}));
		mockedUseOrder.mockReturnValue({
			...idleOrder(),
			variables: {name: 'Иван', phone: '123'},
			isIdle: false,
			isPending: true,
			status: 'pending',
		});
		render(<CheckoutPage />);

		expect(router.replace).not.toHaveBeenCalled();
		expect(screen.getByRole('button', {name: 'Оформить заказ'})).toBeDisabled();
	});

	it('shows order information after success even when the cart is empty', () => {
		mockedUseCart.mockReturnValue(createCartResult({cart: []}));
		mockedUseOrder.mockReturnValue({
			...idleOrder(),
			data: {submitOrder: {name: 'Иван', phone: '123'}},
			variables: {name: 'Иван', phone: '123'},
			isIdle: false,
			isSuccess: true,
			status: 'success',
		});
		render(<CheckoutPage />);

		expect(screen.getByText('Заказ оформлен')).toBeInTheDocument();
		expect(router.replace).not.toHaveBeenCalled();
	});
});
