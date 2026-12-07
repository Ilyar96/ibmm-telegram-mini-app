import {FC} from 'react';
import Link from 'next/link';
import cn from 'classnames';
import CalcSvg from '@assets/calc.svg';
import ShopSvg from '@assets/shop.svg';
import {ROUTER_PATHS} from '@/types/enums';
import {NavProps} from './Nav.props';

export const Nav: FC<NavProps> = ({className}) => {
	return (
		<nav className={cn('nav', className)} id="nav">
			<ul className="nav__list">
				<li className="nav__list-item">
					<Link href={ROUTER_PATHS.CATALOG} className="nav__link">
						<ShopSvg width={20} height={20} />
						<span>Магазин</span>
					</Link>
				</li>
				<li className="nav__list-item">
					<Link href={ROUTER_PATHS.CALC} className="nav__link">
						<CalcSvg width={20} height={20} />
						<span>Калькулятор</span>
					</Link>
				</li>
			</ul>
		</nav>
	);
};
