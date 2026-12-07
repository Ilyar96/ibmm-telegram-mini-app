'use client';

import {FC, memo, useEffect, useState} from 'react';
import cn from 'classnames';
import {Button, Quantity} from '@components/ui';
import {minerCardProps} from './MinerCard.props';
import {capitalizeFirstLetter} from '@/utils/capitalize';
import {onImgError} from '@/utils/onImgError';
import {getMinerImageUrl} from '@/utils/getMinerImageUrl';
import {useCart} from '@/hooks/useCart/useCart';
import Image from 'next/image';

export const MinerCard: FC<minerCardProps> = memo(({miner, quantity}) => {
	const {
		id,
		manufacturer,
		name,
		powerConsumption,
		coolingType,
		formattedPrice,
		priceUnit,
		modelName,
		miningCoin,
		formattedModelHashrate,
		algo,
	} = miner;
	const [isShake, setIsShake] = useState(false);
	const {setCartItem} = useCart();
	const specs = [
		{label: 'Power', value: powerConsumption},
		{label: 'Cooling', value: coolingType},
		{label: 'Coin', value: miningCoin},
		{label: 'Hashrate', value: formattedModelHashrate},
		{label: 'Algo', value: algo},
	].filter(({value}) => value);

	useEffect(() => {
		if (!isShake) {
			return;
		}

		const timer = setTimeout(() => setIsShake(false), 300);

		return () => clearTimeout(timer);
	}, [isShake]);

	const addToCard = () => {
		setCartItem.mutate({minerId: id, quantity: quantity + 1});

		setIsShake(true);
	};

	const removeFromCart = () => {
		setCartItem.mutate({minerId: id, quantity: quantity - 1});

		setIsShake(true);
	};

	return (
		<div className="miner" id={id}>
			<div className="miner__head">
				<div
					className={cn('miner__count', {
						show: quantity > 0,
						shake: isShake && quantity !== 0,
					})}
				>
					{quantity}
				</div>
				<div className="miner__stickers">
					{algo && <div className="miner__algo">{algo}</div>}
					<div className="miner__power">{powerConsumption}</div>
				</div>
				<Image
					src={getMinerImageUrl(modelName)}
					className="miner__img"
					alt={name}
					onError={onImgError}
					width={450}
					height={450}
				/>
			</div>
			<div className="miner__price">
				{formattedPrice} {priceUnit}
			</div>
			<div className="miner__name">
				{capitalizeFirstLetter(manufacturer)} {name}
			</div>
			{specs.length > 0 && (
				<div className="miner__specs">
					{specs.map(({label, value}) => (
						<div className="miner__spec" key={`${id}-${label}`}>
							<span className="miner__spec-label">{label}</span>
							<span className="miner__spec-value">{value}</span>
						</div>
					))}
				</div>
			)}
			{quantity > 0 && (
				<Quantity
					decrease={removeFromCart}
					increase={addToCard}
					value={quantity}
					isWithoutInput={true}
				/>
			)}
			{quantity === 0 && (
				<div className="miner__buy">
					<Button
						className="miner__buy-btn"
						type="button"
						onClick={addToCard}
						fullWidth
					>
						Заказать
					</Button>
				</div>
			)}
		</div>
	);
});
