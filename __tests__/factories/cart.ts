import {useCart} from '@/hooks/useCart';

type CartOverrides = {
	cartQuery?: Partial<ReturnType<typeof useCart>['cartQuery']>;
	setCartItem?: Pick<ReturnType<typeof useCart>['setCartItem'], 'mutate'>;
	totalPrice?: number;
	totalCount?: number;
};

export const createCartResult = ({
	cartQuery = {},
	setCartItem = {
		mutate: jest.fn(),
	},
	totalPrice = 0,
	totalCount = 0,
}: CartOverrides = {}) =>
	({
		cartQuery,
		setCartItem,
		totalPrice,
		totalCount,
	}) as unknown as ReturnType<typeof useCart>;
