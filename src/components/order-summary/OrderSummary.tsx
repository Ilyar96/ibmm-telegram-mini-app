'use client';

import {FC} from 'react';
import {formatNumber} from '@/utils/formatNumber';
import {OrderItem} from '@/components';
import {PRICE_UNIT} from '@/const';
import {useCart} from '@/hooks/useCart/useCart';
import './order-summary.css';

export const OrderSummary: FC = () => {
	const {cartQuery, totalPrice} = useCart();
	const {data} = cartQuery;

	return (
		<div className="order">
			<h2 className="order__title">Заказ</h2>

			<div className="order__grid">
				{data?.cart.map(({miner, quantity}) => (
					<OrderItem miner={miner} quantity={quantity} key={miner.id} />
				))}
			</div>

			<div className="order__result">
				<div className="order__result-left">Итого:</div>
				<div className="order__result-right">
					{formatNumber(totalPrice)} {PRICE_UNIT}
				</div>
			</div>
		</div>
	);
};
