import {act, renderHook} from '@testing-library/react';
import {orderService} from '@/services/order/order.service';
import {useOrder} from './useOrder';
import {createQueryWrapper} from '__tests__/utils/queryWrapper';

jest.mock('@/services/order/order.service', () => ({
	orderService: {addOrderItem: jest.fn()},
}));

const mockedAddOrderItem = jest.mocked(orderService.addOrderItem);

describe('useOrder', () => {
	it('submits the customer details and invalidates the order query', async () => {
		mockedAddOrderItem.mockResolvedValue({
			submitOrder: {name: 'Ada', phone: '+123456789'},
		});
		const {queryClient, wrapper} = createQueryWrapper();
		const invalidateQueries = jest.spyOn(queryClient, 'invalidateQueries');
		const {result} = renderHook(() => useOrder(), {wrapper});

		await act(async () => {
			await result.current.mutateAsync({name: 'Ada', phone: '+123456789'});
		});

		expect(mockedAddOrderItem).toHaveBeenCalledWith('Ada', '+123456789');
		expect(invalidateQueries).toHaveBeenCalledWith({queryKey: ['order']});
	});
});
