import {FC} from 'react';
import {Spinner} from '@components/ui';

export const PageLoader: FC = () => {
	return (
		<div className="page-loader">
			<Spinner />
		</div>
	);
};
