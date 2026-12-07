'use client';

import {FC, memo} from 'react';
import {RadioGroupProps} from './Radio.props';
import {Option} from './option/Option';

export const Radio: FC<RadioGroupProps> = memo(props => {
	const {name, options, selected, onChange} = props;

	const handleChange = (value: string) => onChange?.(value);

	return (
		<div className="calc-radio-wrapper">
			{options.map(({value, title}) => (
				<Option
					key={value}
					groupName={name}
					value={value}
					title={title}
					selected={selected}
					onChange={handleChange}
				/>
			))}
		</div>
	);
});
