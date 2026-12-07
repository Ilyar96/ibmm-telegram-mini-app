'use client';

import {ChangeEvent, FC, useState} from 'react';
import {Button, Input, Spinner} from '../ui';
import {useMiners} from '@/hooks/useMiners/useMiners';
import Modal from '../modal/Modal';
import {CalcAddDevicesListItem} from '../calc-add-devices-list-item/CalcAddDevicesListItem';
import {useDebounce} from 'use-debounce';
import {useCalculator} from '@/hooks/useCalculator/useCalculator';

interface CalcAddDevicesListProps {
	onClose?: () => void;
}

export const CalcAddDevicesList: FC<CalcAddDevicesListProps> = ({onClose}) => {
	const [search, setSearch] = useState('');
	const {clearMiners, isUpdating} = useCalculator();
	const [debouncedSearch] = useDebounce(search, 300);
	const {data, isError, isLoading, isSuccess} = useMiners({
		search: debouncedSearch,
	});
	const miners = data?.miners?.miners ?? [];

	const onSearchChange = (e: ChangeEvent<HTMLInputElement>) => {
		setSearch(e.target.value);
	};

	const onNextClick = () => {
		onClose?.();
	};

	const onClear = () => {
		clearMiners.mutate();
	};

	return (
		<Modal
			title="Выберите устройства для калькулятора"
			onClose={onClose}
			fullHeight
			className="calc-add-devices-list-modal"
		>
			<div className="calc-add-devices-list-wrapper">
				<Input
					data-testid="search-input"
					value={search}
					onChange={onSearchChange}
					disabled={isError}
				/>

				{isLoading && (
					<div data-testid="spinner" className="spinner-wrapper">
						<Spinner />
					</div>
				)}

				{isSuccess && (
					<div className="calc-add-devices-list">
						{miners.length > 0 ? (
							miners.map(miner => (
								<CalcAddDevicesListItem
									data-testid={miner.id}
									key={miner.id}
									miner={miner}
								/>
							))
						) : (
							<div>Устройства не найдены</div>
						)}
					</div>
				)}

				{isError && (
					<div className="calc-add-devices-list-error">
						Не удалось загрузить данные. Повторите попытку позже.
					</div>
				)}

				<div className="calc-add-devices-list-footer">
					<Button
						data-testid="next-button"
						className="calc-button"
						onClick={onNextClick}
						disabled={isUpdating}
						fullWidth
						size="lg"
					>
						{isError ? 'Закрыть' : 'Далее'}
					</Button>
					<Button
						data-testid="clear-button"
						className="calc-button"
						onClick={onClear}
						disabled={isUpdating}
						appearance="danger"
						fullWidth
						size="lg"
					>
						Очистить
					</Button>
				</div>
			</div>
		</Modal>
	);
};
