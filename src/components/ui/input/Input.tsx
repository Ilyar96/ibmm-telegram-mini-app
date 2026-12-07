'use client';

import {FC} from 'react';
import cn from 'classnames';
import {InputProps} from './Input.props';
import CloseSvg from '@assets/close-x.svg';

export const Input: FC<InputProps> = ({
	label,
	className,
	type,
	value,
	setValue,
	...props
}) => {
	const isSearch = type === 'search';

	const onClear = () => {
		setValue?.('');
	};

	return (
		<div
			data-testid="wrapper"
			className={cn('field', className, {
				'field--with-label': label,
			})}
		>
			{label && (
				<label data-testid="label" className="field__label" htmlFor={label.id}>
					{label.text}
				</label>
			)}
			<input
				data-testid="input"
				id={label?.id}
				className="field__input"
				style={{paddingLeft: label?.offset}}
				type={isSearch ? 'text' : type}
				value={value}
				{...props}
			/>
			{isSearch && value && (
				<button
					data-testid="button"
					className="field__clear"
					type="button"
					onClick={onClear}
				>
					<CloseSvg width={14} height={14} />
				</button>
			)}
		</div>
	);
};
