import {FC} from 'react';
import cn from 'classnames';
import {SpinnerProps} from './Spinner.props';
import SpinnerSvg from './ring.svg';

export const Spinner: FC<SpinnerProps> = ({className}) => {
	return <SpinnerSvg className={cn('spinner', className)} />;
};
