'use client';

import {ChangeEvent, FC, useState} from 'react';
import {Input, Button} from '@/components/ui';
import {useAppDispatch, useAppSelector} from '@/hooks/redux';
import {
	getCalcElectricityPrice,
	getCommissionPercent,
} from '@/store/calc/selectors';
import {changeCommission, changeElectricityPrice} from '@/store/calc/calc';
import PlusSvg from '@assets/plus.svg';
import {CalcAddDevicesList} from '../calc-add-devices-list/CalcAddDevicesList';
import {useCoins} from '@/hooks/useCoins/useCoins';

export const CalcFilters: FC = () => {
	const [isAddDevicesOpen, setIsAddDevicesOpen] = useState(false);
	const dispatch = useAppDispatch();
	const {data: coins, isError: isCoinsError} = useCoins();
	const electricityPrice = useAppSelector(getCalcElectricityPrice);
	const commissionPercent = useAppSelector(getCommissionPercent);

	const onElectricityChange = (e: ChangeEvent<HTMLInputElement>) => {
		dispatch(changeElectricityPrice(Number(e.target.value)));
	};

	const onCommissionChange = (e: ChangeEvent<HTMLInputElement>) => {
		dispatch(changeCommission(Number(e.target.value)));
	};

	const onAddDevicesClick = () => {
		setIsAddDevicesOpen(prev => !prev);
	};

	const onAddDevicesClose = () => {
		setIsAddDevicesOpen(false);
	};

	return (
		<div className="calc-filters">
			<Button
				data-testid="add-button"
				appearance="secondary"
				onClick={onAddDevicesClick}
				size="lg"
			>
				<PlusSvg className="calc-filters__plus-icon" />
				<span>Добавить устройства</span>
			</Button>
			{isAddDevicesOpen && <CalcAddDevicesList onClose={onAddDevicesClose} />}
			<div className="calc-filters__item">
				<div className="calc-filters__title">Курс рубля (данные сервера)</div>
				<div>
					{coins?.coins
						? `${coins.coins.rublePrice} ₽ за USD${coins.coins.stale ? ' (сохранённые данные)' : ''}`
						: isCoinsError || coins
							? 'Курс недоступен'
							: 'Загрузка...'}
				</div>
			</div>
			<div className="calc-filters__item">
				<div className="calc-filters__title">
					Цена на эл.энергию (₽/кВт ч.):
				</div>
				<Input
					data-testid="electricity-input"
					className="calc-filters__input"
					value={electricityPrice}
					onChange={onElectricityChange}
					type="number"
					inputMode="decimal"
				/>
			</div>
			<div className="calc-filters__item">
				<div className="calc-filters__title">Комиссия пула (%):</div>
				<Input
					data-testid="commission-input"
					className="calc-filters__input"
					value={commissionPercent}
					onChange={onCommissionChange}
					type="number"
					inputMode="decimal"
				/>
			</div>
		</div>
	);
};
