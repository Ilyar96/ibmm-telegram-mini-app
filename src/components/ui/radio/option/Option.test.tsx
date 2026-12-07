import {render, screen} from '@testing-library/react';
import {Option} from './Option';
import userEvent from '@testing-library/user-event';

describe('Option', () => {
	let onChange: jest.Mock<void, [string]>;

	beforeEach(() => {
		onChange = jest.fn();
	});

	describe('Rendering', () => {
		it('renders the provided title', () => {
			render(
				<Option
					value="option-1"
					title="First option"
					selected="option-1"
					groupName="test"
				/>,
			);
			const label = screen.getByTestId('label');

			expect(label).toHaveTextContent('First option');
		});

		it('renders a radio input', () => {
			render(
				<Option
					value="option-1"
					title="First option"
					selected="option-1"
					groupName="test"
				/>,
			);
			const input = screen.getByTestId('input');

			expect(input).toHaveAttribute('type', 'radio');
		});

		it('passes name to the input', () => {
			render(
				<Option
					value="option-1"
					title="First option"
					selected="option-1"
					groupName="test"
				/>,
			);
			const input = screen.getByTestId('input');

			expect(input).toHaveAttribute('name', 'test');
		});

		it('passes value to the input', () => {
			render(
				<Option
					value="option-1"
					title="First option"
					selected="option-1"
					groupName="test"
				/>,
			);
			const input: HTMLInputElement = screen.getByTestId('input');

			expect(input.value).toBe('option-1');
		});

		it('checks the input when value matches selected', () => {
			render(
				<Option
					value="option-1"
					title="First option"
					selected="option-1"
					groupName="test"
				/>,
			);
			const input = screen.getByTestId('input');

			expect(input).toBeChecked();
		});

		it('does not check the input when value differs from selected', () => {
			render(
				<Option
					value="option-1"
					title="First option"
					selected="option-2"
					groupName="test"
				/>,
			);
			const input = screen.getByTestId('input');

			expect(input).not.toBeChecked();
		});

		it('associates the label and input using htmlFor and id', () => {
			render(
				<Option
					value="option-1"
					title="First option"
					selected="option-2"
					groupName="test"
				/>,
			);

			const inputId = `test_radio_item_with_value__option-1`;
			const input = screen.getByTestId('input');
			const label = screen.getByTestId('label');

			expect(input).toHaveAttribute('id', inputId);
			expect(label).toHaveAttribute('for', inputId);
		});

		it('sets tabindex="0" on the container', () => {
			render(
				<Option
					value="option-1"
					title="First option"
					selected="option-2"
					groupName="test"
				/>,
			);

			const wrapper = screen.getByTestId('wrapper');

			expect(wrapper).toHaveAttribute('tabIndex', '0');
		});

		it('sets tabindex="-1" on the input', () => {
			render(
				<Option
					value="option-1"
					title="First option"
					selected="option-2"
					groupName="test"
				/>,
			);

			const input = screen.getByTestId('input');

			expect(input).toHaveAttribute('tabIndex', '-1');
		});

		it('sets data-checked based on selected', () => {
			render(
				<Option
					value="option-1"
					title="First option"
					selected="option-1"
					groupName="test"
				/>,
			);

			const wrapper = screen.getByTestId('wrapper');

			expect(wrapper).toHaveAttribute('data-checked', 'true');
		});
	});

	describe('Event handling', () => {
		let user: ReturnType<typeof userEvent.setup>;

		beforeEach(() => {
			user = userEvent.setup();
		});

		it('calls onChange with value when the input is selected', async () => {
			render(
				<Option
					value="option-1"
					title="First option"
					selected="option-2"
					groupName="test"
					onChange={onChange}
				/>,
			);

			const input = screen.getByTestId('input');

			await user.click(input);

			expect(onChange).toHaveBeenCalledTimes(1);
			expect(onChange).toHaveBeenCalledWith('option-1');
		});

		it('calls onChange with value when the label is clicked', async () => {
			render(
				<Option
					value="option-1"
					title="First option"
					selected="option-2"
					groupName="test"
					onChange={onChange}
				/>,
			);

			const label = screen.getByTestId('label');

			await user.click(label);

			expect(onChange).toHaveBeenCalledTimes(1);
			expect(onChange).toHaveBeenCalledWith('option-1');
		});

		it('calls onChange with value when Enter is pressed on the container', async () => {
			render(
				<Option
					value="option-1"
					title="First option"
					selected="option-2"
					groupName="test"
					onChange={onChange}
				/>,
			);

			const wrapper = screen.getByTestId('wrapper');

			wrapper.focus();

			await user.keyboard('{Enter}');

			expect(onChange).toHaveBeenCalledTimes(1);
			expect(onChange).toHaveBeenCalledWith('option-1');
		});

		it('does not call onChange when another key is pressed', async () => {
			render(
				<Option
					value="option-1"
					title="First option"
					selected="option-2"
					groupName="test"
					onChange={onChange}
				/>,
			);

			const wrapper = screen.getByTestId('wrapper');

			wrapper.focus();

			await user.keyboard('{Space}');

			expect(onChange).not.toHaveBeenCalled();
		});

		it('does not throw when onChange is not provided', async () => {
			render(
				<Option
					value="option-1"
					title="First option"
					selected="option-2"
					groupName="test"
				/>,
			);

			const input = screen.getByTestId('input');
			const label = screen.getByTestId('label');

			await user.click(input);
			await user.click(label);
		});
	});
});
