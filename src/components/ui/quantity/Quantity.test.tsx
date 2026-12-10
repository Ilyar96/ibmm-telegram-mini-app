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

	describe('Рендеринг', () => {
		it('отображает кнопки увеличения и уменьшения', () => {
			render(<Quantity increase={increase} decrease={decrease} value={1} />);

			expect(screen.getByTestId('quantity-plus-button')).toBeInTheDocument();
			expect(screen.getByTestId('quantity-minus-button')).toBeInTheDocument();
		});

		it('отображает input по умолчанию', () => {
			render(<Quantity increase={increase} decrease={decrease} value={1} />);

			expect(
				screen.queryByTestId('quantity-uncontrolled-input'),
			).not.toBeInTheDocument();
			expect(
				screen.queryByTestId('quantity-controlled-input'),
			).toBeInTheDocument();
		});

		it('не отображает input при isWithoutInput', () => {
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

	describe('CSS-классы', () => {
		it('добавляет базовый класс quantity', () => {
			render(<Quantity increase={increase} decrease={decrease} value={1} />);

			expect(screen.getByTestId('quantity-wrapper')).toHaveClass('quantity');
		});

		it('добавляет класс quantity--without-input', () => {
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

		it('добавляет переданный classNames', () => {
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

	describe('Обычный режим', () => {
		it('отображает переданное значение', () => {
			render(<Quantity increase={increase} decrease={decrease} value={1} />);

			expect(screen.getByTestId('quantity-controlled-input')).toHaveValue(1);
		});

		it('вызывает setValue с числовым значением при изменении input', async () => {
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

		it('вызывает increase при нажатии на кнопку +', async () => {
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

		it('вызывает decrease при нажатии на кнопку -', async () => {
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

	describe('Disabled-состояния', () => {
		it('блокирует обе кнопки при disabled', () => {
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

		it('блокирует input при disabled', () => {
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

		it('блокирует кнопку уменьшения при value равном 1', () => {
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

	describe('Режим commitOnBlur', () => {
		it('не вызывает setValue до потери фокуса', async () => {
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

		it('вызывает setValue при потере фокуса', async () => {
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

		it('фиксирует значение при нажатии Enter', async () => {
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

		it('не позволяет установить значение меньше 1', async () => {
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

		it('ограничивает значение через maxValue', async () => {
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

		it('не вызывает setValue, если значение не изменилось', async () => {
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
			// Введи текущее значение
			// Убери фокус
			// Проверь отсутствие вызова setValue
		});
	});
});
