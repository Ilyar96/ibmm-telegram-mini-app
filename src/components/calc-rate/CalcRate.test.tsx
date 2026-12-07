import {render, screen} from '@testing-library/react';
import {CalcRate} from './CalcRate';

describe('CalcRate', () => {
	it('renders the USD exchange rate', () => {
		render(<CalcRate />);

		expect(screen.getByText('USD:')).toBeInTheDocument();
		expect(screen.getByText('100 ₽')).toBeInTheDocument();
	});

	it('renders the BTC exchange rate', () => {
		render(<CalcRate />);

		expect(screen.getByText('BTC:')).toBeInTheDocument();
		expect(screen.getByText('105 210 $')).toBeInTheDocument();
	});

	it('renders both exchange rates', () => {
		render(<CalcRate />);

		expect(screen.getByText('USD:')).toBeInTheDocument();
		expect(screen.getByText('100 ₽')).toBeInTheDocument();

		expect(screen.getByText('BTC:')).toBeInTheDocument();
		expect(screen.getByText('105 210 $')).toBeInTheDocument();
	});
});
