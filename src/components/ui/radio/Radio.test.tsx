import {render, screen} from '@testing-library/react';
import {Radio} from './Radio';
import userEvent from '@testing-library/user-event';

describe('Radio', () => {
	const options = [
		{value: 'option-1', title: 'First option'},
		{value: 'option-2', title: 'Second option'},
		{value: 'option-3', title: 'Third option'},
	];

	let onChange: jest.Mock;
	let radioInputs: HTMLElement[];
	let user: ReturnType<typeof userEvent.setup>;

	beforeEach(() => {
		user = userEvent.setup();
		onChange = jest.fn();
	});

	describe('Rendering', () => {
		beforeEach(() => {
			render(
				<Radio
					name="test"
					options={options}
					selected={options[0].value}
					onChange={onChange}
				/>,
			);

			radioInputs = screen.getAllByRole('radio');
		});
		it('renders all provided options', () => {
			options.forEach((option, i) => {
				expect(
					radioInputs[i].closest('.calc-radio')?.querySelector('label'),
				).toHaveTextContent(option.title);
			});
		});

		it('renders options with the correct values', () => {
			options.forEach(option => {
				expect(screen.getByDisplayValue(option.value)).toBeInTheDocument();
			});
		});

		it('passes name to all radio inputs', () => {
			radioInputs.forEach(input => {
				expect(input).toHaveAttribute('name', 'test');
			});
		});

		it('checks the selected option', () => {
			expect(radioInputs[0]).toBeChecked();
		});

		it('does not check the other options', () => {
			expect(radioInputs[1]).not.toBeChecked();
			expect(radioInputs[2]).not.toBeChecked();
		});
	});

	describe('Event handling', () => {
		it('calls onChange with the selected value', async () => {
			render(
				<Radio
					name="test"
					options={options}
					selected={options[0].value}
					onChange={onChange}
				/>,
			);

			const radioInputs = screen.getAllByRole('radio');

			await user.click(radioInputs[1]);

			expect(onChange).toHaveBeenCalledWith(options[1].value);
		});

		it('calls onChange once when an option is selected', async () => {
			render(
				<Radio
					name="test"
					options={options}
					selected={options[0].value}
					onChange={onChange}
				/>,
			);

			const radioInputs = screen.getAllByRole('radio');

			await user.click(radioInputs[1]);

			expect(onChange).toHaveBeenCalledTimes(1);
		});

		it('does not call onChange on render', () => {
			render(
				<Radio
					name="test"
					options={options}
					selected={options[0].value}
					onChange={onChange}
				/>,
			);

			expect(onChange).not.toHaveBeenCalled();
		});

		it('does not throw when onChange is not provided', async () => {
			render(
				<Radio name="test" options={options} selected={options[0].value} />,
			);

			const radioInputs = screen.getAllByRole('radio');

			await user.click(radioInputs[1]);
		});
	});
});
