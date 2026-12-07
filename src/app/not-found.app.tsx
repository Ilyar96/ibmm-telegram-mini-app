import {FC} from 'react';
import Link from 'next/link';
import {ROUTER_PATHS} from '@/types/enums';

const NotFound: FC = () => {
	return (
		<main className="not-found">
			<div className="not-found__content">
				<div className="not-found__code" aria-hidden="true">
					404
				</div>
				<h1 className="not-found__title">Страница не найдена</h1>
				<p className="not-found__description">
					Возможно, адрес введён неверно или страница была перемещена.
				</p>
				<Link className="not-found__link" href={ROUTER_PATHS.HOME}>
					На главную
				</Link>
			</div>
		</main>
	);
};

export default NotFound;
