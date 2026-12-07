import {render} from '@testing-library/react';
import {PageLoader} from './PageLoader';

describe('PageLoader', () => {
	it('renders the loading indicator inside the page container', () => {
		const {container} = render(<PageLoader />);

		expect(container.querySelector('.page-loader .spinner')).toBeInTheDocument();
	});
});
