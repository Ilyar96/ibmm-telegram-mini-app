'use client';

import {FC} from 'react';
import {Miner} from '@/types/miner';
import {Button} from '../ui';
import {useCalculator} from '@/hooks/useCalculator/useCalculator';

interface CalcAddDevicesListItemProps {
	miner: Miner;
}

export const CalcAddDevicesListItem: FC<CalcAddDevicesListItemProps> = ({
	miner,
}) => {
	const {minersQuery, setMiner, isUpdating} = useCalculator();
	const isSelected = Boolean(
		minersQuery.data?.calculatorMiners.some(item => item.miner.id === miner.id),
	);

	const onClick = () => {
		setMiner.mutate({minerId: miner.id, quantity: isSelected ? 0 : 1});
	};

	return (
		<Button
			className={`calc-add-devices-list-item${
				isSelected ? ' calc-add-devices-list-item--selected' : ''
			}`}
			appearance="text"
			aria-pressed={isSelected}
			onClick={onClick}
			disabled={isUpdating || minersQuery.isLoading || minersQuery.isError}
		>
			<span>{miner.name}</span>
			<span
				className="calc-add-devices-list-item__indicator"
				aria-hidden="true"
			>
				{isSelected ? '✓' : '+'}
			</span>
		</Button>
	);
};
