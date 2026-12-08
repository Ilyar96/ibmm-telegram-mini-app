import {render, screen} from '@testing-library/react';
import {Radio} from './Radio';
import userEvent from '@testing-library/user-event';

describe('Radio', () => {
	const options = [
		{value: 'option-1', title: 'Первый вариант'},
		{value: 'option-2', title: 'Второй вариант'},
		{value: 'option-3', title: 'Третий вариант'},
	];

	let onChange: jest.Mock;
	let radioInputs: HTMLElement[];
	let user: ReturnType<typeof userEvent.setup>;

	beforeEach(() => {
		user = userEvent.setup();
		onChange = jest.fn();
	});

	describe('Рендеринг', () => {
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
		it('отображает все переданные варианты', () => {
			options.forEach((option, i) => {
				expect(
					radioInputs[i].closest('.calc-radio')?.querySelector('label'),
				).toHaveTextContent(option.title);
			});
		});

		it('отображает варианты с правильными value', () => {
			options.forEach(option => {
				expect(screen.getByDisplayValue(option.value)).toBeInTheDocument();
			});
		});

		it('передаёт name всем radio input', () => {
			radioInputs.forEach(input => {
				expect(input).toHaveAttribute('name', 'test');
			});
		});

		it('отмечает выбранный вариант', () => {
			expect(radioInputs[0]).toBeChecked();
		});

		it('не отмечает остальные варианты', () => {
			expect(radioInputs[1]).not.toBeChecked();
			expect(radioInputs[2]).not.toBeChecked();
		});
	});

	describe('Обработка событий', () => {
		it('вызывает onChange с value выбранного варианта', async () => {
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

		it('вызывает onChange только один раз при выборе варианта', async () => {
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

		it('не вызывает onChange при рендеринге', () => {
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

		it('не вызывает ошибку, если onChange не передан', async () => {
			render(
				<Radio name="test" options={options} selected={options[0].value} />,
			);

			const radioInputs = screen.getAllByRole('radio');

			await user.click(radioInputs[1]);
		});
	});
});
