import {render, screen} from '@testing-library/react';
import {Portal} from './Portal';
import ErrorBoundary from '../error-boundary/ErrorBoundary';

describe('Portal', () => {
	it('renders children into the specified DOM container', async () => {
		const container = document.createElement('div');
		container.id = 'portal-root';

		document.body.appendChild(container);

		render(
			<Portal id="portal-root">
				<div>Portal content</div>
			</Portal>,
		);

		expect(await screen.findByText('Portal content')).toBeInTheDocument();

		expect(container).toContainElement(screen.getByText('Portal content'));

		container.remove();
	});

	it('does not render children without an id', () => {
		render(
			<ErrorBoundary>
				<Portal id="portal-root">
					<div>Portal content</div>
				</Portal>
			</ErrorBoundary>,
		);

		expect(screen.queryByText('Portal content')).not.toBeInTheDocument();
	});

	it('throws when the DOM container is missing', async () => {
		const consoleError = jest.spyOn(console, 'error').mockImplementation();

		render(
			<ErrorBoundary>
				<Portal id="missing-portal-root">
					<div>Portal content</div>
				</Portal>
			</ErrorBoundary>,
		);

		expect(await screen.findByTestId('error-message')).toBeInTheDocument();

		consoleError.mockRestore();
	});
});
