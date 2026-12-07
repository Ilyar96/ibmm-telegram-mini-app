import {render, screen} from '@testing-library/react';
import {Input} from './Input';
import userEvent from '@testing-library/user-event';

describe('Input', () => {
	describe('Рендеринг', () => {
		it('корректно отображает input с переданным value', () => {
			render(<Input value="Hello" readOnly />);

			const input = screen.getByTestId('input');

			expect(input).toBeInTheDocument();
			expect(input).toHaveValue('Hello');
			expect(input).toHaveClass('field__input');
		});

		it('отображает input с пустым значением', () => {
			render(<Input value="" readOnly />);

			const input = screen.getByTestId('input');

			expect(input).toBeInTheDocument();
			expect(input).toHaveValue('');
		});
	});

	describe('Label', () => {
		it('отображает переданный label', () => {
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

		it('не отображает label, если он не передан', () => {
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

	describe('CSS-классы', () => {
		it('добавляет переданный className к базовому классу', () => {
			render(<Input className="custom-field" />);

			expect(screen.getByTestId('wrapper')).toHaveClass(
				'field',
				'custom-field',
			);
		});

		it('добавляет класс field--with-label при наличии label', () => {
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

		it('не добавляет класс field--with-label без label', () => {
			render(<Input />);

			expect(screen.getByTestId('wrapper')).not.toHaveClass(
				'field--with-label',
			);
		});
	});

	describe('Тип input', () => {
		it('устанавливает переданный type для обычного input', () => {
			render(<Input type="email" />);

			expect(screen.getByTestId('input')).toHaveAttribute('type', 'email');
		});

		it('преобразует type="search" в type="text"', () => {
			render(<Input type="search" />);

			expect(screen.getByTestId('input')).toHaveAttribute('type', 'text');
		});
	});

	describe('Кнопка очистки', () => {
		it('отображает кнопку очистки для search с непустым value', () => {
			render(<Input type="search" value="React" readOnly />);

			const button = screen.getByTestId('button');

			expect(button).toBeInTheDocument();
			expect(button).toHaveClass('field__clear');
			expect(button).toHaveAttribute('type', 'button');
		});

		it('не отображает кнопку очистки для search с пустым value', () => {
			render(<Input type="search" value="" readOnly />);

			expect(screen.queryByTestId('button')).not.toBeInTheDocument();
		});

		it('не отображает кнопку очистки для обычного input', () => {
			render(<Input />);

			expect(screen.queryByTestId('button')).not.toBeInTheDocument();
		});
	});

	describe('Очистка значения', () => {
		let user: ReturnType<typeof userEvent.setup>;
		let setValue: jest.Mock;

		beforeEach(() => {
			user = userEvent.setup();
			setValue = jest.fn();
		});

		it('вызывает setValue с пустой строкой при нажатии на кнопку очистки', async () => {
			render(
				<Input type="search" value="React" setValue={setValue} readOnly />,
			);

			const button = screen.getByTestId('button');

			await user.click(button);

			expect(setValue).toHaveBeenCalledTimes(1);
			expect(setValue).toHaveBeenCalledWith('');
		});

		it('не вызывает setValue при отсутствии нажатия на кнопку очистки', async () => {
			render(
				<Input type="search" value="React" setValue={setValue} readOnly />,
			);

			expect(setValue).not.toHaveBeenCalled();
		});

		it('не вызывает ошибку при очистке search без переданного setValue', async () => {
			render(<Input type="search" value="React" readOnly />);

			const button = screen.getByTestId('button');

			await user.click(button);

			expect(button).toBeInTheDocument();
		});
	});

	describe('Дополнительные HTML-атрибуты', () => {
		it('передаёт дополнительные props в input', () => {
			render(<Input type="search" placeholder="Введите email" />);

			expect(screen.getByTestId('input')).toHaveAttribute(
				'placeholder',
				'Введите email',
			);
		});

		it('передаёт disabled в input', () => {
			render(<Input type="search" disabled />);

			expect(screen.getByTestId('input')).toBeDisabled();
		});

		it('передаёт name в input', () => {
			render(<Input type="search" name="email" />);

			expect(screen.getByTestId('input')).toHaveAttribute('name', 'email');
		});
	});
});
