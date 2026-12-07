'use client';

import {FC} from 'react';
import {useRouter} from 'next/navigation';
import {CalcFilters, CalcMinerItem, ErrorMessage} from '@/components';
import {useCalculator} from '@/hooks/useCalculator/useCalculator';
import {Button, Spinner} from '@/components/ui';
import {ROUTER_PATHS} from '@/types/enums';
import './calc.css';

const Calc: FC = () => {
	const {minersQuery, isUpdating} = useCalculator();
	const calcList = minersQuery.data?.calculatorMiners ?? [];
	const router = useRouter();

	return (
		<main>
			<div className="calc">
				<div className="calc__head">
					<h1 className="calc__title">Калькулятор майнинга</h1>
				</div>
				<CalcFilters />
				{minersQuery.isLoading && (
					<div className="calc__spinner-wrapper">
						<Spinner />
					</div>
				)}
				{minersQuery.isError && <ErrorMessage />}
				<div className="calc__list">
					{calcList.map(({miner, quantity}) => {
						return (
							<CalcMinerItem miner={miner} count={quantity} key={miner.id} />
						);
					})}
				</div>
			</div>
			<div className="footer-btns">
				<Button
					className="footer-btns__btn"
					size="lg"
					fullWidth
					onClick={() => router.push(ROUTER_PATHS.CALC_RESULT)}
					disabled={calcList.length === 0 || isUpdating || minersQuery.isError}
				>
					Рассчитать
				</Button>
			</div>
		</main>
	);
};

export default Calc;
