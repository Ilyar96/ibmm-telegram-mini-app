'use client';

import {FC, useEffect, useRef} from 'react';
import {OptionProps} from './Options.props';

export const Option: FC<OptionProps> = props => {
	const {value, title, selected, groupName, onChange} = props;

	const optionRef = useRef<HTMLDivElement>(null);

	const handleChange = () => onChange?.(value);

	useEffect(() => {
		const option = optionRef.current;

		if (!option) return;

		const handleEnterKeyDown = (event: KeyboardEvent) => {
			if (document.activeElement === option && event.key === 'Enter') {
				onChange?.(value);
			}
		};

		option.addEventListener('keydown', handleEnterKeyDown);

		return () => {
			option.removeEventListener('keydown', handleEnterKeyDown);
		};
	}, [value, onChange]);

	const inputId = `${groupName}_radio_item_with_value__${value}`;
	const isChecked = value === selected;

	return (
		<div
			data-testid="wrapper"
			className="calc-radio"
			key={value}
			data-checked={isChecked}
			tabIndex={0}
			ref={optionRef}
		>
			<input
				data-testid="input"
				className="calc-radio__input"
				type="radio"
				name={groupName}
				checked={isChecked}
				id={inputId}
				value={value}
				onChange={handleChange}
				tabIndex={-1}
			/>
			<label
				data-testid="label"
				className="calc-radio__label"
				htmlFor={inputId}
			>
				{title}
			</label>
		</div>
	);
};
