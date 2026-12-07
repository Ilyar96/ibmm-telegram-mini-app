'use client';

import {FC, useState} from 'react';
import {useRouter} from 'next/navigation';
import cn from 'classnames';
import {PRICE_UNIT} from '@/const';
import {CalcPeriod} from '@/types/common';
import {Button, Spinner} from '@/components/ui';
import {useAppSelector} from '@/hooks/redux';
import {
	useCalculator,
	useCalculations,
} from '@/hooks/useCalculator/useCalculator';
import {useAddCalculatorToCart} from '@/hooks/useCart/useCart';
import {
	getCalcElectricityPrice,
	getCommissionPercent,
} from '@/store/calc/selectors';
import {CalcMinerItem, ErrorMessage} from '@/components';
import {formatNumber} from '@/utils/formatNumber';
import {ROUTER_PATHS} from '@/types/enums';
import LightningBoltSvg from '@assets/lightning-bolt.svg';
import CoinStackSvg from '@assets/coin-stack.svg';
import ProfitSvg from '@assets/profit.svg';
import './calc-result.css';

const CalcResult: FC = () => {
	const [period, setPeriod] = useState<CalcPeriod>('день');
	const {minersQuery} = useCalculator();
	const addToCart = useAddCalculatorToCart();
	const electricityPrice = useAppSelector(getCalcElectricityPrice);
	const commissionPercent = useAppSelector(getCommissionPercent);
	const router = useRouter();
	const calcDataList = minersQuery.data?.calculatorMiners ?? [];
	const days = period === 'неделя' ? 7 : period === 'месяц' ? 30 : 1;
	const calculations = useCalculations(
		calcDataList.map(({miner, quantity}) => ({
			minerId: miner.id,
			count: quantity,
			days,
			electricityPrice,
			commissionPercent,
		})),
	);

	const onFooterBtnClick = () => {
		addToCart.mutate(
			calcDataList.map(({miner, quantity}) => ({minerId: miner.id, quantity})),
			{onSuccess: () => router.push(ROUTER_PATHS.CART)},
		);
	};

	if (minersQuery.isError || calculations.some(query => query.isError)) {
		return <ErrorMessage />;
	}

	if (minersQuery.isLoading || calculations.some(query => query.isPending)) {
		return (
			<div className="calc-result__spinner">
				<Spinner />
			</div>
		);
	}

	const results = calculations.flatMap(query =>
		query.data ? [query.data] : [],
	);
	if (results.length !== calculations.length) {
		return <ErrorMessage />;
	}
	const totalIncome = results.reduce((sum, result) => sum + result.income, 0);
	const totalElectricityCost = results.reduce(
		(sum, result) => sum + result.electricityCost,
		0,
	);
	const totalProfit = results.reduce((sum, result) => sum + result.profit, 0);

	return (
		<main>
			<div className="calc-result">
				<div className="calc-result__head">
					<div className="calc-result__title">Ваш приблизительный доход:</div>
					{results.some(result => result.stale) && (
						<div>Расчёт выполнен по сохранённым рыночным данным.</div>
					)}
					<div className="calc-result__total-income">
						<div className="calc-result__income-price">
							{formatNumber(totalProfit, 2)}
						</div>
						<div className="calc-result__income-unit">
							{PRICE_UNIT}/{period}
						</div>
					</div>
				</div>
				<div className="calc-result__body result-card">
					<div className="result-card__tabs">
						<Button
							className={cn('result-card__tab', {
								active: period === 'день',
							})}
							appearance="text"
							onClick={() => setPeriod('день')}
						>
							<span>День</span>
						</Button>
						<Button
							className={cn('result-card__tab', {
								active: period === 'неделя',
							})}
							appearance="text"
							onClick={() => setPeriod('неделя')}
						>
							<span>Неделя</span>
						</Button>
						<Button
							className={cn('result-card__tab', {
								active: period === 'месяц',
							})}
							appearance="text"
							onClick={() => setPeriod('месяц')}
						>
							<span>Месяц</span>
						</Button>
					</div>
					<div className="result-card__body">
						<div className="result-card__card">
							<div className="result-card__item">
								<div className="result-card__left">
									<CoinStackSvg
										className="result-card__revenue-icon"
										width={20}
										height={20}
									/>
									<span>Доход:</span>
								</div>
								<div className="result-card__right">
									{formatNumber(totalIncome, 2)} {PRICE_UNIT}
								</div>
							</div>
							<div className="result-card__item">
								<div className="result-card__left">
									<LightningBoltSvg
										className="result-card__electricity-icon"
										width={20}
										height={20}
									/>
									<span>Стоимость эл-ва:</span>
								</div>
								<div className="result-card__right">
									{formatNumber(totalElectricityCost, 2)} {PRICE_UNIT}
								</div>
							</div>
							<div className="result-card__item">
								<div className="result-card__left">
									<ProfitSvg
										className="result-card__profit-icon"
										width={20}
										height={20}
									/>
									<span>Прибыль:</span>
								</div>
								<div className="result-card__right">
									{formatNumber(totalProfit, 2)} {PRICE_UNIT}
								</div>
							</div>
						</div>
					</div>
				</div>

				<div className="result-card__list">
					{calcDataList.map(({miner, quantity}, index) => (
						<CalcMinerItem
							miner={miner}
							count={quantity}
							key={miner.id}
							calculation={results[index]}
							isResult
						/>
					))}
				</div>
			</div>
			<div className="footer-btns">
				<Button
					className="footer-btns__btn"
					size="lg"
					fullWidth
					onClick={onFooterBtnClick}
					disabled={calcDataList.length === 0 || addToCart.isPending}
				>
					Добавить в корзину
				</Button>
			</div>
		</main>
	);
};

export default CalcResult;
