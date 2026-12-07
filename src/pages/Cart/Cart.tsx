'use client';

import {FC} from 'react';
import {useRouter} from 'next/navigation';
import {CartItem, CartItemSkeleton} from '@/components';
import {Button} from '@/components/ui';
import {ROUTER_PATHS} from '@/types/enums';
import {formatNumber} from '@/utils/formatNumber';
import {PRICE_UNIT} from '@/const';
import {useCart} from '@/hooks/useCart/useCart';
import './cart.css';
import classNames from 'classnames';

const CartPage: FC = () => {
	const {cartQuery, totalPrice} = useCart();
	const {data, isLoading} = cartQuery;
	const router = useRouter();
	const isCartEmpty = data?.cart.length === 0;

	const onFooterBtnClick = () => {
		if (!isCartEmpty) {
			router.push(ROUTER_PATHS.CHECKOUT);
			return;
		}
		router.back();
	};

	const CartItemSkeletons = () =>
		Array.from({length: 2}, (_, index) => <CartItemSkeleton key={index} />);

	return (
		<div>
			<div className="cart">
				<h1 className="cart__title">Корзина</h1>
				{isLoading
					? CartItemSkeletons()
					: !isCartEmpty && (
							<div className="cart__grid">
								{data?.cart.map(({miner, quantity}) => (
									<CartItem miner={miner} quantity={quantity} key={miner.id} />
								))}
							</div>
						)}
				{!isCartEmpty && (
					<div className="cart__total">
						<div className="cart__total-item">
							<div className="cart__total-label">Общая сумма: </div>
							<div
								className={classNames('cart__total-value', {
									'cart__total-value--skeleton': isLoading,
								})}
							>
								{!isLoading && `${formatNumber(totalPrice)} ${PRICE_UNIT}`}
							</div>
						</div>
					</div>
				)}
				{isCartEmpty && <div className="cart__empty">Корзина пуста</div>}
			</div>
			<div className="footer-btns">
				<Button
					className="footer-btns__btn"
					size="lg"
					fullWidth
					onClick={onFooterBtnClick}
				>
					{!isCartEmpty ? 'Перейти к оформлению заказа' : 'Назад'}
				</Button>
			</div>
		</div>
	);
};

export default CartPage;
