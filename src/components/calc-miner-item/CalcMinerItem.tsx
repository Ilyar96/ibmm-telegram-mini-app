'use client';

import {FC, useRef, useState} from 'react';
import {CalcMinerItemProps} from './CalcMinerItem.props';
import {onImgError} from '@/utils/onImgError';
import {getMinerImageUrl} from '@/utils/getMinerImageUrl';
import {Modal} from '@/components';
import {Button, Quantity} from '@/components/ui';
import {useCalculator} from '@/hooks/useCalculator';
import {normalizeCount} from '@/utils/normalizeCount';
import {PRICE_UNIT, REMOVE_ITEM_FROM_CART_TEXT} from '@/const';
import cn from 'classnames';
import {formatNumber} from '@/utils/formatNumber';
import LightningBoltSvg from '@assets/lightning-bolt.svg';
import CoinStackSvg from '@assets/coin-stack.svg';
import TrashSvg from '@/assets/trash.svg';
import ProfitSvg from '@assets/profit.svg';
import Image from 'next/image';

export const CalcMinerItem: FC<CalcMinerItemProps> = ({
	miner,
	count,
	isResult,
	calculation,
}) => {
	console.log('calculation: ', calculation);
	const {name, manufacturer, modelName, formattedModelHashrate} = miner;
	const [isModalActive, setModalActive] = useState(false);
	const {setMiner, isUpdating} = useCalculator();
	const quantityPending = useRef(false);

	const setMinerCount = (newCount: number) => {
		const quantity = Math.min(normalizeCount(newCount), 10000);
		if (isUpdating || quantityPending.current || quantity === count) return;
		quantityPending.current = true;
		setMiner.mutate(
			{minerId: miner.id, quantity},
			{
				onSettled: () => {
					quantityPending.current = false;
				},
			},
		);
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
		setMiner.mutate(
			{minerId: miner.id, quantity: 0},
			{
				onSuccess: handleModalClose,
			},
		);
	};

	return (
		<>
			<div
				className={cn('calc-item', {
					'calc-item--result': isResult,
				})}
			>
				<div className="calc-item__img">
					<Image
						data-testid="miner-image"
						src={getMinerImageUrl(modelName)}
						className="calc-item__img"
						alt={name}
						onError={onImgError}
						width={100}
						height={100}
					/>
				</div>
				<div className="calc-item__body">
					<div className="calc-item__name">
						{`${manufacturer} ${isResult ? name : modelName}`}
					</div>
					{!isResult && (
						<>
							<div className="calc-item__info">
								<div className="calc-item__label">Хэшрейт: </div>
								<div className="calc-item__value">{formattedModelHashrate}</div>
							</div>

							<div className="calc-item__bottom">
								<Button
									data-testid="delete-button"
									className="calc-item__delete"
									appearance="outlined"
									onClick={onRemoveFromCart}
									disabled={isUpdating}
								>
									<TrashSvg />
								</Button>
								<Quantity
									classNames="calc-item__quantity"
									value={count}
									setValue={setMinerCount}
									decrease={() => setMinerCount(count - 1)}
									increase={() => setMinerCount(count + 1)}
									isBtnsDisabledStatus={true}
									disabled={isUpdating}
									commitOnBlur
									maxValue={10000}
								/>
							</div>
						</>
					)}
					{isResult && <div className="calc-item__count">{count} шт</div>}
					{isResult && calculation && (
						<div className="calc-item__result">
							<div className="calc-item__item">
								<div className="calc-item__left">
									<CoinStackSvg
										className="calc-item__coins-icon"
										width={14}
										height={14}
									/>
									<span>Награда:</span>
								</div>
								<div
									data-testid="single-coin-profit-value"
									className="calc-item__right"
								>
									{calculation.dailyCoinProfit.single != null ? (
										`${formatNumber(calculation.dailyCoinProfit.single, 12)} ${miner.miningCoin}`
									) : (
										<>
											<span data-testid="doge-coin-profit">
												{calculation.dailyCoinProfit.doge != null &&
													`${formatNumber(calculation.dailyCoinProfit.doge, 12)} DOGE`}
											</span>
											<br />
											<span data-testid="ltc-coin-profit">
												{calculation.dailyCoinProfit.ltc != null &&
													`${formatNumber(calculation.dailyCoinProfit.ltc, 12)} LTC`}
											</span>
										</>
									)}
								</div>
							</div>
							<div className="calc-item__item">
								<div className="calc-item__left">
									<LightningBoltSvg
										className="calc-item__electricity-icon"
										width={14}
										height={14}
									/>
									<span>Стоимость эл-ва:</span>
								</div>
								<div
									data-testid="electricityCost-value"
									className="calc-item__right"
								>
									{formatNumber(calculation.electricityCost, 2)} {PRICE_UNIT}
								</div>
							</div>
							<div className="calc-item__item">
								<div className="calc-item__left">
									<ProfitSvg
										className="calc-item__profit-icon"
										width={14}
										height={14}
									/>
									<span>Прибыль:</span>
								</div>
								<div data-testid="profit-value" className="calc-item__right">
									{formatNumber(calculation.profit, 2)} {PRICE_UNIT}
								</div>
							</div>
						</div>
					)}
				</div>
			</div>
			{isModalActive && (
				<Modal title="Удалить товар?" onClose={handleModalClose}>
					<div className="modal__text">{REMOVE_ITEM_FROM_CART_TEXT}</div>
					<div className="modal__footer">
						<Button
							data-testid="confirm-delete-button"
							className="modal__btn"
							onClick={onDeleteConfirm}
							disabled={isUpdating}
						>
							Удалить
						</Button>
					</div>
				</Modal>
			)}
		</>
	);
};
