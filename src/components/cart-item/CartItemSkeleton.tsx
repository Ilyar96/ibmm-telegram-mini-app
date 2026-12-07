'use client';

import {FC} from 'react';

export const CartItemSkeleton: FC = () => {
	return (
		<div className="cart-item cart-item--skeleton" aria-hidden="true">
			<div className="cart-item__skeleton-image cart-item__skeleton-block" />
			<div className="cart-item__body">
				<div className="cart-item__skeleton-name cart-item__skeleton-block" />
				<div className="cart-item__skeleton-info cart-item__skeleton-block" />
				<div className="cart-item__skeleton-price cart-item__skeleton-block" />
				<div className="cart-item__bottom">
					{Array.from({length: 4}, (_, index) => (
						<div
							className="cart-item__skeleton-button cart-item__skeleton-block"
							key={index}
						/>
					))}
				</div>
			</div>
		</div>
	);
};
