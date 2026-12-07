'use client';

import {FC} from 'react';
import {formatNumber} from '@/utils/formatNumber';
import {multiplyPrice} from '@/utils/price';
import {onImgError} from '@/utils/onImgError';
import {getMinerImageUrl} from '@/utils/getMinerImageUrl';
import {OrderItemProps} from './OrderItem.props';
import Image from 'next/image';

export const OrderItem: FC<OrderItemProps> = ({miner, quantity}) => {
	const {name, manufacturer, modelName, formattedModelHashrate, priceUnit} =
		miner;
	const totalPrice = multiplyPrice(miner.price, quantity);

	return (
		<div className="order-item">
			<div className="order-item__img">
				<Image
					src={getMinerImageUrl(modelName)}
					className="order-item__img"
					alt={name}
					onError={onImgError}
					width={100}
					height={100}
				/>
			</div>
			<div className="order-item__body">
				<div className="order-item__name">
					{manufacturer} {modelName}
				</div>
				<div className="order-item__info">
					<div className="order-item__label">Хэшрейт: </div>
					<div className="order-item__value">{formattedModelHashrate}</div>
				</div>
				<div className="cart-item__info">
					<div className="cart-item__label">Количество: </div>
					<div className="cart-item__value">{quantity}</div>
				</div>
			</div>
			<div className="order-item__right">
				<div className="order-item__price">
					{formatNumber(totalPrice)} {priceUnit}
				</div>
			</div>
		</div>
	);
};
