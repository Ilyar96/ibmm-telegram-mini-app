import {render, screen} from '@testing-library/react';
import {Quantity} from './Quantity';
import userEvent from '@testing-library/user-event';

describe('Quantity', () => {
	let increase: jest.Mock;
	let decrease: jest.Mock;
	let setValue: jest.Mock<void, [number]>;
	let user: ReturnType<typeof userEvent.setup>;

	beforeEach(() => {
		increase = jest.fn();
		decrease = jest.fn();
		setValue = jest.fn();
		user = userEvent.setup();
	});

	describe('Rendering', () => {
		it('renders increment and decrement buttons', () => {
			render(<Quantity increase={increase} decrease={decrease} value={1} />);

			expect(screen.getByTestId('quantity-plus-button')).toBeInTheDocument();
			expect(screen.getByTestId('quantity-minus-button')).toBeInTheDocument();
		});

		it('renders the input by default', () => {
			render(<Quantity increase={increase} decrease={decrease} value={1} />);

			expect(
				screen.queryByTestId('quantity-uncontrolled-input'),
			).not.toBeInTheDocument();
			expect(
				screen.queryByTestId('quantity-controlled-input'),
			).toBeInTheDocument();
		});

		it('hides the input when isWithoutInput is set', () => {
			render(
				<Quantity
					increase={increase}
					decrease={decrease}
					value={1}
					isWithoutInput
				/>,
			);

			expect(
				screen.queryByTestId('quantity-uncontrolled-input'),
			).not.toBeInTheDocument();
			expect(
				screen.queryByTestId('quantity-controlled-input'),
			).not.toBeInTheDocument();
		});
	});

	describe('CSS classes', () => {
		it('adds the base quantity class', () => {
			render(<Quantity increase={increase} decrease={decrease} value={1} />);

			expect(screen.getByTestId('quantity-wrapper')).toHaveClass('quantity');
		});

		it('adds the quantity--without-input class', () => {
			render(
				<Quantity
					increase={increase}
					decrease={decrease}
					value={1}
					isWithoutInput
				/>,
			);

			expect(screen.getByTestId('quantity-wrapper')).toHaveClass(
				'quantity',
				'quantity--without-input',
			);
		});

		it('adds the provided classNames', () => {
			render(
				<Quantity
					increase={increase}
					decrease={decrease}
					value={1}
					classNames="custom-class"
				/>,
			);

			expect(screen.getByTestId('quantity-wrapper')).toHaveClass(
				'quantity',
				'custom-class',
			);
		});
	});

	describe('Normal mode', () => {
		it('renders the provided value', () => {
			render(<Quantity increase={increase} decrease={decrease} value={1} />);

			expect(screen.getByTestId('quantity-controlled-input')).toHaveValue(1);
		});

		it('calls setValue with a number when the input changes', async () => {
			render(
				<Quantity
					increase={increase}
					decrease={decrease}
					value={1}
					setValue={setValue}
				/>,
			);
			const input = screen.getByTestId('quantity-controlled-input');

			expect(input).toHaveValue(1);

			await user.clear(input);
			await user.type(input, '5');

			expect(setValue).toHaveBeenCalledTimes(2);
		});

		it('calls increase when the plus button is clicked', async () => {
			render(
				<Quantity
					increase={increase}
					decrease={decrease}
					value={1}
					setValue={setValue}
				/>,
			);

			await user.click(screen.getByTestId('quantity-plus-button'));

			expect(increase).toHaveBeenCalledTimes(1);
			expect(decrease).not.toHaveBeenCalled();
		});

		it('calls decrease when the minus button is clicked', async () => {
			render(
				<Quantity
					increase={increase}
					decrease={decrease}
					value={1}
					setValue={setValue}
				/>,
			);

			await user.click(screen.getByTestId('quantity-minus-button'));

			expect(decrease).toHaveBeenCalledTimes(1);
			expect(increase).not.toHaveBeenCalled();
		});
	});

	describe('Disabled states', () => {
		it('disables both buttons when disabled', () => {
			render(
				<Quantity
					increase={increase}
					decrease={decrease}
					value={1}
					setValue={setValue}
					disabled
					isBtnsDisabledStatus
				/>,
			);

			expect(screen.getByTestId('quantity-plus-button')).toBeDisabled();
			expect(screen.getByTestId('quantity-minus-button')).toBeDisabled();
		});

		it('disables the input when disabled', () => {
			render(
				<Quantity
					increase={increase}
					decrease={decrease}
					value={1}
					setValue={setValue}
					disabled
				/>,
			);

			expect(screen.getByTestId('quantity-controlled-input')).toBeDisabled();
		});

		it('disables the decrement button when value is 1', () => {
			render(
				<Quantity
					increase={increase}
					decrease={decrease}
					value={1}
					setValue={setValue}
					isBtnsDisabledStatus
				/>,
			);

			expect(screen.getByTestId('quantity-minus-button')).toBeDisabled();
		});
	});

	describe('commitOnBlur mode', () => {
		it('does not call setValue before blur', async () => {
			render(
				<Quantity
					increase={increase}
					decrease={decrease}
					value={1}
					setValue={setValue}
					commitOnBlur
				/>,
			);
			const input = screen.getByTestId('quantity-uncontrolled-input');

			expect(input).toHaveValue(1);

			await user.clear(input);
			await user.type(input, '5');

			expect(setValue).not.toHaveBeenCalled();
		});

		it('calls setValue on blur', async () => {
			render(
				<Quantity
					increase={increase}
					decrease={decrease}
					value={1}
					setValue={setValue}
					commitOnBlur
				/>,
			);
			const input = screen.getByTestId('quantity-uncontrolled-input');

			expect(input).toHaveValue(1);

			await user.clear(input);
			await user.type(input, '5');
			await user.tab();

			expect(setValue).toHaveBeenCalledTimes(1);
			expect(setValue).toHaveBeenCalledWith(5);
		});

		it('commits the value on Enter', async () => {
			render(
				<Quantity
					increase={increase}
					decrease={decrease}
					value={1}
					setValue={setValue}
					commitOnBlur
				/>,
			);
			const input = screen.getByTestId('quantity-uncontrolled-input');

			expect(input).toHaveValue(1);

			await user.clear(input);
			await user.type(input, '5');
			await user.keyboard('{Enter}');

			expect(setValue).toHaveBeenCalledTimes(1);
			expect(setValue).toHaveBeenCalledWith(5);
		});

		it('does not allow a value below 1', async () => {
			render(
				<Quantity
					increase={increase}
					decrease={decrease}
					value={2}
					setValue={setValue}
					commitOnBlur
				/>,
			);
			const input = screen.getByTestId('quantity-uncontrolled-input');

			expect(input).toHaveValue(2);

			await user.clear(input);
			await user.type(input, '0');
			await user.keyboard('{Enter}');

			expect(setValue).toHaveBeenCalledTimes(1);
			expect(setValue).toHaveBeenCalledWith(1);
		});

		it('limits the value to maxValue', async () => {
			render(
				<Quantity
					increase={increase}
					decrease={decrease}
					value={1}
					setValue={setValue}
					commitOnBlur
					maxValue={10}
				/>,
			);
			const input = screen.getByTestId('quantity-uncontrolled-input');

			expect(input).toHaveValue(1);

			await user.clear(input);
			await user.type(input, '11');
			await user.keyboard('{Enter}');

			expect(setValue).toHaveBeenCalledTimes(1);
			expect(setValue).toHaveBeenCalledWith(10);
		});

		it('does not call setValue if the value has not changed', async () => {
			render(
				<Quantity
					increase={increase}
					decrease={decrease}
					value={1}
					setValue={setValue}
					commitOnBlur
				/>,
			);
			const input = screen.getByTestId('quantity-uncontrolled-input');

			expect(input).toHaveValue(1);

			await user.clear(input);
			await user.type(input, '1');
			await user.keyboard('{Enter}');

			expect(setValue).not.toHaveBeenCalled();
		});
	});
});
