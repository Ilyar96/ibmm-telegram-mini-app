import {render} from '@testing-library/react';
import {Spinner} from './Spinner';

describe('Spinner', () => {
	it('отображает SVG', () => {
		const {container} = render(<Spinner />);

		const svg = container.querySelector('svg');
		expect(svg).toBeInTheDocument();
	});

	it('добавляет класс spinner', () => {
		render(<Spinner />);

		const {container} = render(<Spinner />);

		const svg = container.querySelector('svg');
		expect(svg).toHaveClass('spinner');
	});

	it('добавляет переданный className', () => {
		render(<Spinner className="custom-spinner" />);
		render(<Spinner />);

		const {container} = render(<Spinner className="custom-spinner" />);

		const svg = container.querySelector('svg');
		expect(svg).toHaveClass('spinner', 'custom-spinner');
	});
});
