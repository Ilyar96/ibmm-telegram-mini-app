'use client';

import {FC, useEffect, useLayoutEffect} from 'react';
import {useRouter} from 'next/navigation';
import {OrderSummary, OrderInfo, CheckoutForm} from '@/components';
import {Button} from '@/components/ui';
import {useAppDispatch} from '@/hooks/redux';
import {resetCheckoutForm} from '@/store/order/order';
import {ROUTER_PATHS} from '@/types/enums';
import {useCart} from '@/hooks/useCart/useCart';
import './checkout.css';
import {useOrder} from '@/hooks/useOrder/useOrder';

const CheckoutPage: FC = () => {
	const router = useRouter();
	const {cartQuery, totalPrice} = useCart();
	const submitOrder = useOrder();
	const {isPending: isOrderPending, isSuccess: isOrderSuccess} = submitOrder;
	const dispatch = useAppDispatch();
	const isRedirectToHome =
		cartQuery.data !== undefined &&
		totalPrice === 0 &&
		!isOrderPending &&
		!isOrderSuccess;

	useLayoutEffect(() => {
		dispatch(resetCheckoutForm());
	}, [dispatch]);

	useEffect(() => {
		if (isRedirectToHome) {
			router.replace(ROUTER_PATHS.HOME);
		}
	}, [isRedirectToHome, router]);

	if (isRedirectToHome) {
		return null;
	}

	if (isOrderSuccess) {
		return (
			<div className="checkout-success">
				<OrderInfo />
			</div>
		);
	}

	return (
		<main>
			<OrderSummary />
			<CheckoutForm submitOrder={submitOrder.mutateAsync} />
			<div className="footer-btns footer-btns--order">
				<Button
					className="footer-btns__btn"
					size="lg"
					appearance="text"
					onClick={() => router.back()}
				>
					Отмена
				</Button>
				<Button
					className="footer-btns__btn footer-btns__btn--submit"
					size="lg"
					form="order-form"
					type="submit"
					disabled={isOrderPending}
				>
					Оформить заказ
				</Button>
			</div>
		</main>
	);
};

export default CheckoutPage;
