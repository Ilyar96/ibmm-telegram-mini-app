import {fireEvent, render, screen, waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {Modal} from './Modal';

jest.mock('@/components', () => ({
	Portal: ({children}: {children: React.ReactNode}) => <>{children}</>,
}));

describe('Modal', () => {
	it('renders title and children and applies the full-height class', async () => {
		render(
			<Modal title="Confirmation" fullHeight>
				<div>Modal content</div>
			</Modal>,
		);

		expect(await screen.findByRole('dialog')).toBeInTheDocument();
		expect(screen.getByText('Confirmation')).toBeInTheDocument();
		expect(screen.getByText('Modal content')).toBeInTheDocument();
		expect(screen.getByTestId('modal')).toHaveClass(
			'modal',
			'modal--full-height',
		);
		expect(screen.getByRole('dialog')).toHaveAttribute(
			'aria-labelledby',
			screen.getByText('Confirmation').id,
		);
	});

	it('calls onClose from the close button', async () => {
		const user = userEvent.setup();
		const onClose = jest.fn();
		render(<Modal title="Test" onClose={onClose}>Content</Modal>);

		await user.click(await screen.findByTestId('modal-close-button'));

		expect(onClose).toHaveBeenCalledTimes(1);
	});

	it('calls onClose on Escape and on backdrop click', async () => {
		const onClose = jest.fn();
		render(<Modal title="Test" onClose={onClose}>Content</Modal>);

		await screen.findByTestId('modal');
		fireEvent.keyDown(window, {key: 'Escape'});
		await userEvent.click(screen.getByTestId('modal'));

		expect(onClose).toHaveBeenCalledTimes(2);
	});

	it('restores focus to the previously focused element after unmount', async () => {
		const trigger = document.createElement('button');
		document.body.appendChild(trigger);
		trigger.focus();

		const {unmount} = render(<Modal title="Test">Content</Modal>);
		await screen.findByRole('dialog');
		unmount();

		await waitFor(() => expect(trigger).toHaveFocus());
		trigger.remove();
	});
});