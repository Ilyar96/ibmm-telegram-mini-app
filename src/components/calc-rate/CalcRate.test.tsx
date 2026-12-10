import {render, screen} from '@testing-library/react';
import {CalcRate} from './CalcRate';

describe('CalcRate', () => {
	it('отображает курс USD', () => {
		render(<CalcRate />);

		expect(screen.getByText('USD:')).toBeInTheDocument();
		expect(screen.getByText('100 ₽')).toBeInTheDocument();
	});

	it('отображает курс BTC', () => {
		render(<CalcRate />);

		expect(screen.getByText('BTC:')).toBeInTheDocument();
		expect(screen.getByText('105 210 $')).toBeInTheDocument();
	});

	it('отображает оба валютных курса', () => {
		render(<CalcRate />);

		expect(screen.getByText('USD:')).toBeInTheDocument();
		expect(screen.getByText('100 ₽')).toBeInTheDocument();

		expect(screen.getByText('BTC:')).toBeInTheDocument();
		expect(screen.getByText('105 210 $')).toBeInTheDocument();
	});
});
