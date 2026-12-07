'use client';

import {FC, useState} from 'react';
import {CartItemProps} from './CartItem.props';
import {onImgError} from '@/utils/onImgError';
import {getMinerImageUrl} from '@/utils/getMinerImageUrl';
import {Modal} from '@/components';
import {Button, Quantity} from '@/components/ui';
import TrashSvg from '@/assets/trash.svg';
import {formatNumber} from '@/utils/formatNumber';
import {multiplyPrice} from '@/utils/price';
import {REMOVE_ITEM_FROM_CART_TEXT} from '@/const';
import {useCart} from '@/hooks/useCart/useCart';
import Image from 'next/image';

export const CartItem: FC<CartItemProps> = ({miner, quantity: quantity}) => {
	const {name, manufacturer, modelName, formattedModelHashrate, priceUnit} =
		miner;
	const [isModalActive, setModalActive] = useState(false);
	const {setCartItem} = useCart();
	const totalPrice = multiplyPrice(miner.price, quantity);

	const addToCard = () => {
		setCartItem.mutate({minerId: miner.id, quantity: quantity + 1});
	};

	const setMinerCount = (quantity: number) => {
		setCartItem.mutate({minerId: miner.id, quantity});
	};

	const reduceFromCart = () => {
		if (quantity <= 1) {
			return;
		}

		setCartItem.mutate({minerId: miner.id, quantity: quantity - 1});
	};

	const handleModalOpen = () => {
		setModalActive(true);
	};

	const handleModalClose = () => {
		setModalActive(false);
	};

	const onRemoveFromCart = () => {
		handleModalOpen();
	};

	const onDeleteConfirm = () => {
		setCartItem.mutate({minerId: miner.id, quantity: 0});
	};

	return (
		<>
			<div className="cart-item">
				<div className="cart-item__img">
					<Image
						src={getMinerImageUrl(modelName)}
						className="cart-item__img"
						alt={name}
						onError={onImgError}
						width={100}
						height={100}
					/>
				</div>
				<div className="cart-item__body">
					<div className="cart-item__name">
						{manufacturer} {modelName}
					</div>
					<div className="cart-item__info">
						<div className="cart-item__label">Хэшрейт: </div>
						<div className="cart-item__value">{formattedModelHashrate}</div>
					</div>
					<div data-testid="cart-item-price" className="cart-item__price">
						{formatNumber(miner.price, 2)} {priceUnit}
						{quantity > 1 && (
							<>
								{' / '}
								{formatNumber(totalPrice)} {priceUnit}
							</>
						)}
					</div>

					<div className="cart-item__bottom">
						<Button
							data-testid="delete-button"
							className="cart-item__delete"
							appearance="outlined"
							onClick={onRemoveFromCart}
						>
							<TrashSvg />
						</Button>
						<Quantity
							classNames="cart-item__quantity"
							value={quantity}
							setValue={setMinerCount}
							decrease={reduceFromCart}
							increase={addToCard}
							isBtnsDisabledStatus={true}
						/>
					</div>
				</div>
			</div>
			{isModalActive && (
				<Modal title="Удалить товар" onClose={handleModalClose}>
					<div className="modal__text">{REMOVE_ITEM_FROM_CART_TEXT}</div>
					<div className="modal__footer">
						<Button
							data-testid="confirm-delete-button"
							className="modal__btn"
							onClick={onDeleteConfirm}
						>
							Удалить
						</Button>
					</div>
				</Modal>
			)}
		</>
	);
};
