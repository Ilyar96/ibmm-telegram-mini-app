import {render, screen} from '@testing-library/react';
import {Nav} from './Nav';
import {ROUTER_PATHS} from '@/types/enums';

describe('Nav', () => {
	it('renders links to the shop and calculator', () => {
		render(<Nav />);

		expect(screen.getByRole('link', {name: 'Магазин'})).toHaveAttribute(
			'href',
			ROUTER_PATHS.CATALOG,
		);
		expect(screen.getByRole('link', {name: 'Калькулятор'})).toHaveAttribute(
			'href',
			ROUTER_PATHS.CALC,
		);
	});

	it('adds the provided CSS class', () => {
		render(<Nav className="nav--custom" />);

		expect(screen.getByRole('navigation')).toHaveClass('nav', 'nav--custom');
	});
});
