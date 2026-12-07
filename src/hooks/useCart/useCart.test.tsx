import {act, renderHook, waitFor} from '@testing-library/react';
import {toast} from 'react-toastify';
import {cartService, CartQuantityLimitError} from '@/services/cart/cart.service';
import type {GetCartQuery} from '@/types/generated/graphql';
import {mockMiners} from '__tests__/fixtures/miners';
import {useAddCalculatorToCart, useCart} from './useCart';
import {createQueryWrapper} from '__tests__/utils/queryWrapper';

jest.mock('@/services/cart/cart.service', () => {
	const actual = jest.requireActual<typeof import('@/services/cart/cart.service')>(
		'@/services/cart/cart.service',
	);
	return {
		...actual,
		cartService: {
			getCartData: jest.fn(),
			addCartItem: jest.fn(),
			getCalculatorTargets: jest.fn(),
			setCalculatorTargets: jest.fn(),
		},
	};
});

jest.mock('react-toastify', () => ({
	toast: {error: jest.fn()},
}));

const mockedCartService = jest.mocked(cartService);
const miner: GetCartQuery['cart'][number]['miner'] = {
	...mockMiners[0],
	hardwareSource: 'test',
	hardwareUpdatedAt: null,
	priceCondition: null,
	priceSource: 'test',
	priceStale: false,
	priceUpdatedAt: null,
	priceUrl: null,
	priceUsd: null,
};

describe('useCart', () => {
	it('adds fractional prices in kopecks, including quantities', async () => {
		mockedCartService.getCartData.mockResolvedValue({
			cart: [
				{miner: {...miner, price: 236840.07}, quantity: 1},
				{miner: {...miner, id: 'second', price: 320000}, quantity: 1},
				{miner: {...miner, id: 'third', price: 105000}, quantity: 1},
				{miner: {...miner, id: 'fourth', price: 0.1}, quantity: 3},
			],
		});
		const {wrapper} = createQueryWrapper();
		const {result} = renderHook(() => useCart(), {wrapper});

		await waitFor(() => expect(result.current.cartQuery.data).toBeDefined());
		expect(result.current.totalPrice).toBe(661840.37);
		expect(result.current.totalCount).toBe(6);
	});

	it('computes cart totals and invalidates the cart after changing an item', async () => {
		mockedCartService.getCartData.mockResolvedValue({
			cart: [{miner, quantity: 2}],
		});
		mockedCartService.addCartItem.mockResolvedValue({setCartItem: []});
		const {wrapper} = createQueryWrapper();
		const {result} = renderHook(() => useCart(), {wrapper});

		await waitFor(() => expect(result.current.cartQuery.data).toBeDefined());
		expect(result.current.totalPrice).toBe(miner.price * 2);
		expect(result.current.totalCount).toBe(2);

		await act(async () => {
			await result.current.setCartItem.mutateAsync({
				minerId: miner.id,
				quantity: 3,
			});
		});

		expect(mockedCartService.addCartItem).toHaveBeenCalledWith(miner.id, 3);
		await waitFor(() =>
			expect(mockedCartService.getCartData).toHaveBeenCalledTimes(2),
		);
	});
});

describe('useAddCalculatorToCart', () => {
	const items = [{minerId: miner.id, quantity: 2}];
	const targets = [{minerId: miner.id, quantity: 5}];

	it('reuses targets for a failed attempt and clears them after a successful retry', async () => {
		mockedCartService.getCalculatorTargets.mockResolvedValue(targets);
		mockedCartService.setCalculatorTargets
			.mockRejectedValueOnce(new Error('temporary error'))
			.mockResolvedValueOnce(undefined);
		const {wrapper} = createQueryWrapper();
		const {result} = renderHook(() => useAddCalculatorToCart(), {wrapper});

		await act(async () => {
			await expect(result.current.mutateAsync(items)).rejects.toThrow(
				'temporary error',
			);
		});
		await act(async () => {
			await result.current.mutateAsync(items);
		});

		expect(mockedCartService.getCalculatorTargets).toHaveBeenCalledTimes(1);
		expect(mockedCartService.setCalculatorTargets).toHaveBeenNthCalledWith(
			1,
			targets,
		);
		await act(async () => {
			await result.current.mutateAsync(items);
		});
		expect(mockedCartService.getCalculatorTargets).toHaveBeenCalledTimes(2);
	});

	it('shows the specific quantity limit message for that error', async () => {
		mockedCartService.getCalculatorTargets.mockRejectedValue(
			new CartQuantityLimitError(),
		);
		const {wrapper} = createQueryWrapper();
		const {result} = renderHook(() => useAddCalculatorToCart(), {wrapper});

		await act(async () => {
			await expect(result.current.mutateAsync(items)).rejects.toThrow(
				CartQuantityLimitError,
			);
		});

		expect(toast.error).toHaveBeenCalledWith(
			'В корзине не может быть больше 10000 устройств одной модели',
		);
	});
});
