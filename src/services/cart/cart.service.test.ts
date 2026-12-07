import {graphqlClient} from '@/api/graphql/client';
import {CART_MUTATION} from '@/api/graphql/mutations/cart';
import {CART_QUERY} from '@/api/graphql/queries/cart';
import type {GetCartQuery} from '@/types/generated/graphql';
import {mockMiners} from '__tests__/fixtures/miners';
import {cartService, CartQuantityLimitError} from './cart.service';

jest.mock('@/api/graphql/client', () => ({
	graphqlClient: {request: jest.fn()},
}));

const request = jest.mocked(graphqlClient.request);
const cartMiner: GetCartQuery['cart'][number]['miner'] = {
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

describe('cartService', () => {
	beforeEach(() => {
		jest.restoreAllMocks();
		request.mockReset();
	});

	it('fetches cart data', () => {
		cartService.getCartData();

		expect(request).toHaveBeenCalledWith(CART_QUERY);
	});

	it('sends a cart item mutation with the requested miner and quantity', () => {
		cartService.addCartItem('miner-1', 4);

		expect(request).toHaveBeenCalledWith(CART_MUTATION, {
			minerId: 'miner-1',
			quantity: 4,
		});
	});

	it('adds requested quantities to existing cart quantities', async () => {
		jest.spyOn(cartService, 'getCartData').mockResolvedValueOnce({
			cart: [
				{miner: {...cartMiner, id: 'miner-1'}, quantity: 3},
				{miner: {...cartMiner, id: 'miner-2'}, quantity: 2},
			],
		});

		await expect(
			cartService.getCalculatorTargets([
				{minerId: 'miner-1', quantity: 4},
				{minerId: 'miner-3', quantity: 1},
			]),
		).resolves.toEqual([
			{minerId: 'miner-1', quantity: 7},
			{minerId: 'miner-3', quantity: 1},
		]);
	});

	it('rejects a target quantity above the per-miner limit', async () => {
		jest.spyOn(cartService, 'getCartData').mockResolvedValueOnce({
			cart: [{miner: {...cartMiner, id: 'miner-1'}, quantity: 9999}],
		});

		await expect(
			cartService.getCalculatorTargets([
				{minerId: 'miner-1', quantity: 2},
			]),
		).rejects.toBeInstanceOf(CartQuantityLimitError);
	});

	it('sends calculator targets sequentially', async () => {
		const addCartItem = jest
			.spyOn(cartService, 'addCartItem')
			.mockResolvedValue({setCartItem: []});

		await cartService.setCalculatorTargets([
			{minerId: 'miner-1', quantity: 3},
			{minerId: 'miner-2', quantity: 5},
		]);

		expect(addCartItem).toHaveBeenNthCalledWith(1, 'miner-1', 3);
		expect(addCartItem).toHaveBeenNthCalledWith(2, 'miner-2', 5);
	});
});
