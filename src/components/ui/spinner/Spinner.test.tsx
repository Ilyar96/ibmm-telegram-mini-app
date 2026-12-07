import {render} from '@testing-library/react';
import {Spinner} from './Spinner';

describe('Spinner', () => {
	it('renders an SVG', () => {
		const {container} = render(<Spinner />);

		const svg = container.querySelector('svg');
		expect(svg).toBeInTheDocument();
	});

	it('adds the spinner class', () => {
		render(<Spinner />);

		const {container} = render(<Spinner />);

		const svg = container.querySelector('svg');
		expect(svg).toHaveClass('spinner');
	});

	it('adds the provided className', () => {
		render(<Spinner className="custom-spinner" />);
		render(<Spinner />);

		const {container} = render(<Spinner className="custom-spinner" />);

		const svg = container.querySelector('svg');
		expect(svg).toHaveClass('spinner', 'custom-spinner');
	});
});
