import {cartService, CartQuantityLimitError, CartTarget} from '@/services/cart/cart.service';
import {SetCartItemMutationVariables} from '@/types/generated/graphql';
import {getCartTotals} from '@/utils/getCartTotals';
import {useQuery, useMutation, useQueryClient} from '@tanstack/react-query';
import {useMemo, useRef} from 'react';
import {toast} from 'react-toastify';

export function useCart() {
	const queryClient = useQueryClient();

	const cartQuery = useQuery({
		queryKey: ['cart'],
		queryFn: () => cartService.getCartData(),
	});

	const totals = useMemo(
		() => getCartTotals(cartQuery.data?.cart ?? []),
		[cartQuery.data?.cart],
	);

	const setCartItem = useMutation({
		mutationFn: ({minerId, quantity}: SetCartItemMutationVariables) =>
			cartService.addCartItem(String(minerId), quantity),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: ['cart'],
			});
		},
	});

	return {
		cartQuery,
		setCartItem,
		totalPrice: totals.totalPrice,
		totalCount: totals.totalCount,
	};
}

export function useAddCalculatorToCart() {
	const queryClient = useQueryClient();
	const targets = useRef<CartTarget[] | null>(null);

	return useMutation({
		mutationFn: async (items: CartTarget[]) => {
			if (!targets.current) {
				targets.current = await cartService.getCalculatorTargets(items);
			}
			await cartService.setCalculatorTargets(targets.current);
		},
		onSuccess: () => { targets.current = null; },
		onError: error => {
			toast.error(error instanceof CartQuantityLimitError
				? error.message
				: 'Не удалось добавить устройства в корзину. Повторите попытку.');
		},
		onSettled: () => queryClient.invalidateQueries({queryKey: ['cart']}),
	});
}
