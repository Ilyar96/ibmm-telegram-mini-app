'use client';

import {ChangeEvent, FC, useRef} from 'react';
import cn from 'classnames';
import {QuantityProps} from './Quantity.props';
import {normalizeCount} from '@/utils/normalizeCount';

export const Quantity: FC<QuantityProps> = ({
	decrease,
	increase,
	classNames,
	isWithoutInput,
	setValue,
	value,
	isBtnsDisabledStatus,
	disabled,
	commitOnBlur,
	maxValue,
}) => {
	const inputRef = useRef<HTMLInputElement>(null);
	const onChange = (e: ChangeEvent<HTMLInputElement>) =>
		setValue?.(Number(e.target.value));
	const commit = (input: HTMLInputElement, offset = 0) => {
		const count = Math.min(
			maxValue ?? Infinity,
			normalizeCount(Number(input.value)) + offset,
		);
		const next = Math.max(1, count);
		input.value = String(next);
		if (next !== value) setValue?.(next);
	};
	const changeBy = (offset: number) => {
		if (commitOnBlur && inputRef.current) {
			commit(inputRef.current, offset);
		} else if (offset > 0) {
			increase();
		} else {
			decrease();
		}
	};

	return (
		<div
			data-testid="quantity-wrapper"
			className={cn(
				'quantity',
				{'quantity--without-input': isWithoutInput},
				classNames,
			)}
		>
			<button
				data-testid="quantity-minus-button"
				className="quantity__btn quantity__btn--minus"
				onPointerDown={
					commitOnBlur ? event => event.preventDefault() : undefined
				}
				onClick={() => changeBy(-1)}
				type="button"
				disabled={
					disabled || (!commitOnBlur && isBtnsDisabledStatus && value <= 1)
				}
			>
				-
			</button>
			{!isWithoutInput &&
				(commitOnBlur ? (
					<input
						data-testid="quantity-uncontrolled-input"
						key={value}
						ref={inputRef}
						defaultValue={value}
						onBlur={event => commit(event.currentTarget)}
						onKeyDown={event => {
							if (event.key === 'Enter') event.currentTarget.blur();
						}}
						className="quantity__input"
						type="number"
						inputMode="numeric"
						min={1}
						max={maxValue}
						disabled={disabled}
					/>
				) : (
					<input
						data-testid="quantity-controlled-input"
						value={value}
						onChange={onChange}
						className="quantity__input"
						type="number"
						inputMode="numeric"
						disabled={disabled}
					/>
				))}
			<button
				data-testid="quantity-plus-button"
				className="quantity__btn quantity__btn--plus"
				onPointerDown={
					commitOnBlur ? event => event.preventDefault() : undefined
				}
				onClick={() => changeBy(1)}
				type="button"
				disabled={disabled}
			>
				+
			</button>
		</div>
	);
};
