import {render, screen} from '@testing-library/react';
import {Input} from './Input';
import userEvent from '@testing-library/user-event';

describe('Input', () => {
	describe('Rendering', () => {
		it('renders the input with the provided value', () => {
			render(<Input value="Hello" readOnly />);

			const input = screen.getByTestId('input');

			expect(input).toBeInTheDocument();
			expect(input).toHaveValue('Hello');
			expect(input).toHaveClass('field__input');
		});

		it('renders an input with an empty value', () => {
			render(<Input value="" readOnly />);

			const input = screen.getByTestId('input');

			expect(input).toBeInTheDocument();
			expect(input).toHaveValue('');
		});
	});

	describe('Label', () => {
		it('renders the provided label', () => {
			render(
				<Input
					label={{
						text: 'Email',
						id: 'email',
						offset: 10,
					}}
				/>,
			);

			const input = screen.getByTestId('input');
			const label = screen.getByTestId('label');
			const wrapper = screen.getByTestId('wrapper');

			expect(label).toBeInTheDocument();
			expect(label).toHaveTextContent('Email');
			expect(label).toHaveAttribute('for', 'email');
			expect(input).toBeInTheDocument();
			expect(input).toHaveStyle({paddingLeft: 10});
			expect(input).toHaveAttribute('id', 'email');
			expect(wrapper).toHaveClass('field--with-label');
		});

		it('does not render a label when none is provided', () => {
			render(<Input />);

			const input = screen.getByTestId('input');
			const label = screen.queryByTestId('label');
			const wrapper = screen.getByTestId('wrapper');

			expect(label).not.toBeInTheDocument();
			expect(input).toBeInTheDocument();
			expect(wrapper).not.toHaveClass('field--with-label');
			expect(input).not.toHaveAttribute('id');
		});
	});

	describe('CSS classes', () => {
		it('adds the provided className to the base class', () => {
			render(<Input className="custom-field" />);

			expect(screen.getByTestId('wrapper')).toHaveClass(
				'field',
				'custom-field',
			);
		});

		it('adds the field--with-label class when a label is provided', () => {
			render(
				<Input
					label={{
						text: 'Email',
						id: 'email',
						offset: 10,
					}}
				/>,
			);

			expect(screen.getByTestId('wrapper')).toHaveClass(
				'field',
				'field--with-label',
			);
		});

		it('does not add the field--with-label class without a label', () => {
			render(<Input />);

			expect(screen.getByTestId('wrapper')).not.toHaveClass(
				'field--with-label',
			);
		});
	});

	describe('Input type', () => {
		it('sets the provided type for a regular input', () => {
			render(<Input type="email" />);

			expect(screen.getByTestId('input')).toHaveAttribute('type', 'email');
		});

		it('converts type="search" to type="text"', () => {
			render(<Input type="search" />);

			expect(screen.getByTestId('input')).toHaveAttribute('type', 'text');
		});
	});

	describe('Clear button', () => {
		it('shows the clear button for a nonempty search', () => {
			render(<Input type="search" value="React" readOnly />);

			const button = screen.getByTestId('button');

			expect(button).toBeInTheDocument();
			expect(button).toHaveClass('field__clear');
			expect(button).toHaveAttribute('type', 'button');
		});

		it('hides the clear button for an empty search', () => {
			render(<Input type="search" value="" readOnly />);

			expect(screen.queryByTestId('button')).not.toBeInTheDocument();
		});

		it('hides the clear button for a regular input', () => {
			render(<Input />);

			expect(screen.queryByTestId('button')).not.toBeInTheDocument();
		});
	});

	describe('Clearing the value', () => {
		let user: ReturnType<typeof userEvent.setup>;
		let setValue: jest.Mock;

		beforeEach(() => {
			user = userEvent.setup();
			setValue = jest.fn();
		});

		it('calls setValue with an empty string when cleared', async () => {
			render(
				<Input type="search" value="React" setValue={setValue} readOnly />,
			);

			const button = screen.getByTestId('button');

			await user.click(button);

			expect(setValue).toHaveBeenCalledTimes(1);
			expect(setValue).toHaveBeenCalledWith('');
		});

		it('does not call setValue without clicking clear', async () => {
			render(
				<Input type="search" value="React" setValue={setValue} readOnly />,
			);

			expect(setValue).not.toHaveBeenCalled();
		});

		it('clears a search without a setValue handler without throwing', async () => {
			render(<Input type="search" value="React" readOnly />);

			const button = screen.getByTestId('button');

			await user.click(button);

			expect(button).toBeInTheDocument();
		});
	});

	describe('Additional HTML attributes', () => {
		it('passes additional props to the input', () => {
			render(<Input type="search" placeholder="Enter email" />);

			expect(screen.getByTestId('input')).toHaveAttribute(
				'placeholder',
				'Enter email',
			);
		});

		it('passes disabled to the input', () => {
			render(<Input type="search" disabled />);

			expect(screen.getByTestId('input')).toBeDisabled();
		});

		it('passes name to the input', () => {
			render(<Input type="search" name="email" />);

			expect(screen.getByTestId('input')).toHaveAttribute('name', 'email');
		});
	});
});
