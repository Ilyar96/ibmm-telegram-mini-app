import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {Button} from './Button';

describe('Button', () => {
	describe('Rendering', () => {
		it('renders the provided children', () => {
			render(<Button>Save</Button>);

			const button = screen.getByRole('button', {name: 'Save'});

			expect(button).toHaveTextContent('Save');
			expect(button).toHaveClass('button');
			expect(button).toBeInTheDocument();
		});

		it('sets default props', () => {
			render(<Button>Save</Button>);

			const button = screen.getByRole('button');

			expect(button).toHaveAttribute('type', 'button');

			expect(button).not.toHaveClass('button--small', 'button--large');

			expect(button).not.toHaveClass(
				'button--danger',
				'button--secondary',
				'button--outlined',
				'button--text',
			);
		});

		it('renders nested React elements inside the button', () => {
			render(
				<Button>
					<span data-testid="inner-btn">Save</span>
				</Button>,
			);

			const inner = screen.getByTestId('inner-btn');

			expect(inner).toBeInTheDocument();

			expect(screen.getByRole('button')).toContainElement(inner);
		});
	});

	describe('Button sizes', () => {
		it('adds the button--small class for size="sm"', () => {
			render(<Button size="sm">Save</Button>);

			const button = screen.getByRole('button');

			expect(button).toHaveClass('button--small');
			expect(button).not.toHaveClass('button--large');
		});

		it('adds the button--large class for size="lg"', () => {
			render(<Button size="lg">Save</Button>);

			const button = screen.getByRole('button');

			expect(button).toHaveClass('button--large');
			expect(button).not.toHaveClass('button--small');
		});

		it('does not add size classes for size="md"', () => {
			render(<Button size="md">Save</Button>);

			const button = screen.getByRole('button');

			expect(button).not.toHaveClass('button--large');
			expect(button).not.toHaveClass('button--small');
		});
	});

	describe('Appearance variants', () => {
		it('adds the button--danger class for appearance="danger"', () => {
			render(<Button appearance="danger">Save</Button>);

			const button = screen.getByRole('button');

			expect(button).toHaveClass('button--danger');
			expect(button).not.toHaveClass(
				'button--secondary',
				'button--outlined',
				'button--text',
			);
		});

		it('adds the button--secondary class for appearance="secondary"', () => {
			render(<Button appearance="secondary">Save</Button>);

			const button = screen.getByRole('button');

			expect(button).toHaveClass('button--secondary');
			expect(button).not.toHaveClass(
				'button--danger',
				'button--outlined',
				'button--text',
			);
		});

		it('adds the button--outlined class for appearance="outlined"', () => {
			render(<Button appearance="outlined">Save</Button>);

			const button = screen.getByRole('button');

			expect(button).toHaveClass('button--outlined');
			expect(button).not.toHaveClass(
				'button--secondary',
				'button--danger',
				'button--text',
			);
		});

		it('adds the button--text class for appearance="text"', () => {
			render(<Button appearance="text">Save</Button>);

			const button = screen.getByRole('button');

			expect(button).toHaveClass('button--text');
			expect(button).not.toHaveClass(
				'button--secondary',
				'button--outlined',
				'button--danger',
			);
		});
	});

	describe('Additional CSS classes', () => {
		it('adds the provided className to the base class', () => {
			render(<Button className="custom-button">Save</Button>);

			expect(screen.getByRole('button')).toHaveClass('button', 'custom-button');
		});

		it('adds the button--full-width class when fullWidth is true', () => {
			render(<Button fullWidth>Save</Button>);

			expect(screen.getByRole('button')).toHaveClass(
				'button',
				'button--full-width',
			);
		});

		it('does not add the button--full-width class when fullWidth is false', () => {
			render(<Button fullWidth={false}>Save</Button>);

			const button = screen.getByRole('button');

			expect(button).toHaveClass('button');
			expect(button).not.toHaveClass('button--full-width');
		});
	});

	describe('HTML attributes', () => {
		it('sets type="submit"', () => {
			render(<Button type="submit">Save</Button>);

			expect(screen.getByRole('button')).toHaveAttribute('type', 'submit');
		});

		it('sets type="reset"', () => {
			render(<Button type="reset">Reset</Button>);

			expect(screen.getByRole('button')).toHaveAttribute('type', 'reset');
		});

		it('passes additional HTML attributes', () => {
			render(<Button title="Save">Save</Button>);

			expect(screen.getByRole('button')).toHaveAttribute('title', 'Save');
		});

		it('disables the button when the prop is set', () => {
			render(<Button disabled>Save</Button>);

			expect(screen.getByRole('button')).toBeDisabled();
		});
	});

	describe('Event handling', () => {
		let user: ReturnType<typeof userEvent.setup>;
		let onClick: jest.Mock;

		beforeEach(() => {
			user = userEvent.setup();
			onClick = jest.fn();
		});

		it('calls onClick once for one click', async () => {
			render(<Button onClick={onClick}>Save</Button>);

			await user.click(screen.getByRole('button'));

			expect(onClick).toHaveBeenCalled();
			expect(onClick).toHaveBeenCalledTimes(1);
		});

		it('calls onClick three times for three clicks', async () => {
			render(<Button onClick={onClick}>Save</Button>);

			const button = screen.getByRole('button');

			await user.click(button);
			await user.click(button);
			await user.click(button);

			expect(onClick).toHaveBeenCalled();
			expect(onClick).toHaveBeenCalledTimes(3);
		});

		it('does not call onClick when disabled', async () => {
			render(
				<Button onClick={onClick} disabled>
					Save
				</Button>,
			);

			await user.click(screen.getByRole('button'));

			expect(onClick).not.toHaveBeenCalled();
		});
	});
});
