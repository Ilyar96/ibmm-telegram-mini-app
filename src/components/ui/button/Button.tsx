import {FC} from 'react';
import cn from 'classnames';
import {ButtonProps} from './button.props';

export const Button: FC<ButtonProps> = ({
	children,
	className,
	type = 'button',
	size = 'md',
	appearance = 'primary',
	fullWidth,
	...props
}) => {
	return (
		<button
			className={cn(
				'button',
				className,
				{'button--small': size === 'sm'},
				{'button--large': size === 'lg'},
				{'button--danger': appearance === 'danger'},
				{'button--secondary': appearance === 'secondary'},
				{'button--outlined': appearance === 'outlined'},
				{'button--text': appearance === 'text'},
				{'button--full-width': fullWidth},
			)}
			type={type}
			{...props}
		>
			{children}
		</button>
	);
};
