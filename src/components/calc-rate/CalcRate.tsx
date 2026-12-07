import {FC} from 'react';

export const CalcRate: FC = () => {
	return (
		<div className="calc-rate">
			<div className="calc-rate__item">
				<div className="calc-rate__label">USD:</div>
				<div className="calc-rate__value">100 ₽</div>
			</div>
			<div className="calc-rate__item">
				<div className="calc-rate__label">BTC:</div>
				<div className="calc-rate__value">105 210 $</div>
			</div>
		</div>
	);
};
