import type {useCart} from '@/hooks/useCart/useCart';
import type {
	GetCartQuery,
	SetCartItemMutation,
	SetCartItemMutationVariables,
} from '@/types/generated/graphql';
import {getCartTotals} from '@/utils/getCartTotals';
import {mockMiners} from '../fixtures/miners';
import {
	createMutationResult,
	createQueryResult,
	type QueryOverrides,
} from './query';

type CartResult = ReturnType<typeof useCart>;
type CartItemOverrides = {
	miner?: Partial<GetCartQuery['cart'][number]['miner']>;
	quantity?: number;
};
type CartOverrides = {
	cartQuery?: QueryOverrides<GetCartQuery>;
	cart?: CartItemOverrides[];
	setCartItem?: Pick<CartResult['setCartItem'], 'mutate'>;
	totalPrice?: number;
	totalCount?: number;
};

export const createCartResult = ({
	cartQuery = {},
	cart,
	setCartItem,
	totalPrice,
	totalCount,
}: CartOverrides = {}): CartResult => {
	const data =
		cart !== undefined
			? {
					cart: cart.map(({miner, quantity = 1}) => ({
						miner: {
							...mockMiners[0],
							hardwareSource: 'test',
							hardwareUpdatedAt: null,
							priceCondition: null,
							priceSource: 'test',
							priceStale: false,
							priceUpdatedAt: null,
							priceUrl: null,
							priceUsd: null,
							...miner,
						},
						quantity,
					})),
				}
			: 'data' in cartQuery
				? cartQuery.data
				: cartQuery.isLoading || cartQuery.isError
					? undefined
					: {cart: []};
	const totals = getCartTotals(data?.cart ?? []);
	return {
		cartQuery: createQueryResult({...cartQuery, data}),
		setCartItem: createMutationResult<
			SetCartItemMutation,
			SetCartItemMutationVariables
		>(setCartItem?.mutate),
		totalPrice: totalPrice ?? totals.totalPrice,
		totalCount: totalCount ?? totals.totalCount,
	};
};
