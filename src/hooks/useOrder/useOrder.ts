import {orderService} from '@/services/order/order.service';
import {SubmitOrderMutationVariables} from '@/types/generated/graphql';
import {useMutation, useQueryClient} from '@tanstack/react-query';

export function useOrder() {
	const queryClient = useQueryClient();

	const submitOrder = useMutation({
		mutationFn: ({name, phone}: SubmitOrderMutationVariables) =>
			orderService.addOrderItem(name, phone),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: ['order'],
			});
		},
	});

	return submitOrder;
}
