import {GetCartQuery} from '@/types/generated/graphql';

export const getCartTotals = (cartData: GetCartQuery['cart']) => {
	const defaultTotals = {totalPrice: 0, totalCount: 0};
	return (
		cartData?.reduce((acc, item) => {
			acc.totalPrice += item.miner.price * item.quantity;
			acc.totalCount += item.quantity;
			return acc;
		}, defaultTotals) ?? defaultTotals
	);
};
