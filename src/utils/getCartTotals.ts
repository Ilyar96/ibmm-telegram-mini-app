import {GetCartQuery} from '@/types/generated/graphql';
import {priceInKopecks} from '@/utils/price';

export const getCartTotals = (cartData: GetCartQuery['cart']) => {
	const defaultTotals = {totalKopecks: 0, totalCount: 0};
	const totals =
		cartData?.reduce((acc, item) => {
			acc.totalKopecks += priceInKopecks(item.miner.price) * item.quantity;
			acc.totalCount += item.quantity;
			return acc;
		}, defaultTotals) ?? defaultTotals;
	return {totalPrice: totals.totalKopecks / 100, totalCount: totals.totalCount};
};
