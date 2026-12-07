import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {Button} from './Button';

describe('Button', () => {
	describe('Рендеринг', () => {
		it('корректно отображает переданный children', () => {
			render(<Button>Сохранить</Button>);

			const button = screen.getByRole('button', {name: 'Сохранить'});

			expect(button).toHaveTextContent('Сохранить');
			expect(button).toHaveClass('button');
			expect(button).toBeInTheDocument();
		});

		it('устанавливает значения props по умолчанию', () => {
			render(<Button>Сохранить</Button>);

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

		it('отображает вложенные React-элементы внутри кнопки', () => {
			render(
				<Button>
					<span data-testid="inner-btn">Сохранить</span>
				</Button>,
			);

			const inner = screen.getByTestId('inner-btn');

			expect(inner).toBeInTheDocument();

			expect(screen.getByRole('button')).toContainElement(inner);
		});
	});

	describe('Размеры кнопки', () => {
		it('добавляет класс button--small при size="sm"', () => {
			render(<Button size="sm">Сохранить</Button>);

			const button = screen.getByRole('button');

			expect(button).toHaveClass('button--small');
			expect(button).not.toHaveClass('button--large');
		});

		it('добавляет класс button--large при size="lg"', () => {
			render(<Button size="lg">Сохранить</Button>);

			const button = screen.getByRole('button');

			expect(button).toHaveClass('button--large');
			expect(button).not.toHaveClass('button--small');
		});

		it('не добавляет классы размеров при size="md"', () => {
			render(<Button size="md">Сохранить</Button>);

			const button = screen.getByRole('button');

			expect(button).not.toHaveClass('button--large');
			expect(button).not.toHaveClass('button--small');
		});
	});

	describe('Варианты оформления', () => {
		it('добавляет класс button--danger при appearance="danger"', () => {
			render(<Button appearance="danger">Сохранить</Button>);

			const button = screen.getByRole('button');

			expect(button).toHaveClass('button--danger');
			expect(button).not.toHaveClass(
				'button--secondary',
				'button--outlined',
				'button--text',
			);
		});

		it('добавляет класс button--secondary при appearance="secondary"', () => {
			render(<Button appearance="secondary">Сохранить</Button>);

			const button = screen.getByRole('button');

			expect(button).toHaveClass('button--secondary');
			expect(button).not.toHaveClass(
				'button--danger',
				'button--outlined',
				'button--text',
			);
		});

		it('добавляет класс button--outlined при appearance="outlined"', () => {
			render(<Button appearance="outlined">Сохранить</Button>);

			const button = screen.getByRole('button');

			expect(button).toHaveClass('button--outlined');
			expect(button).not.toHaveClass(
				'button--secondary',
				'button--danger',
				'button--text',
			);
		});

		it('добавляет класс button--text при appearance="text"', () => {
			render(<Button appearance="text">Сохранить</Button>);

			const button = screen.getByRole('button');

			expect(button).toHaveClass('button--text');
			expect(button).not.toHaveClass(
				'button--secondary',
				'button--outlined',
				'button--danger',
			);
		});
	});

	describe('Дополнительные CSS-классы', () => {
		it('добавляет переданный className к базовому классу', () => {
			render(<Button className="custom-button">Сохранить</Button>);

			expect(screen.getByRole('button')).toHaveClass('button', 'custom-button');
		});

		it('добавляет класс button--full-width при fullWidth=true', () => {
			render(<Button fullWidth>Сохранить</Button>);

			expect(screen.getByRole('button')).toHaveClass(
				'button',
				'button--full-width',
			);
		});

		it('не добавляет класс button--full-width при fullWidth=false', () => {
			render(<Button fullWidth={false}>Сохранить</Button>);

			const button = screen.getByRole('button');

			expect(button).toHaveClass('button');
			expect(button).not.toHaveClass('button--full-width');
		});
	});

	describe('HTML-атрибуты', () => {
		it('устанавливает type="submit"', () => {
			render(<Button type="submit">Сохранить</Button>);

			expect(screen.getByRole('button')).toHaveAttribute('type', 'submit');
		});

		it('устанавливает type="reset"', () => {
			render(<Button type="reset">Сбросить</Button>);

			expect(screen.getByRole('button')).toHaveAttribute('type', 'reset');
		});

		it('передаёт дополнительные HTML-атрибуты', () => {
			render(<Button title="Сохранить">Сохранить</Button>);

			expect(screen.getByRole('button')).toHaveAttribute('title', 'Сохранить');
		});

		it('устанавливает disabled при передаче соответствующего prop', () => {
			render(<Button disabled>Сохранить</Button>);

			expect(screen.getByRole('button')).toBeDisabled();
		});
	});

	describe('Обработка событий', () => {
		let user: ReturnType<typeof userEvent.setup>;
		let onClick: jest.Mock;

		beforeEach(() => {
			user = userEvent.setup();
			onClick = jest.fn();
		});

		it('вызывает onClick один раз при одном нажатии', async () => {
			render(<Button onClick={onClick}>Сохранить</Button>);

			await user.click(screen.getByRole('button'));

			expect(onClick).toHaveBeenCalled();
			expect(onClick).toHaveBeenCalledTimes(1);
		});

		it('вызывает onClick три раза при трёх нажатиях', async () => {
			render(<Button onClick={onClick}>Сохранить</Button>);

			const button = screen.getByRole('button');

			await user.click(button);
			await user.click(button);
			await user.click(button);

			expect(onClick).toHaveBeenCalled();
			expect(onClick).toHaveBeenCalledTimes(3);
		});

		it('не вызывает onClick при нажатии на disabled-кнопку', async () => {
			render(
				<Button onClick={onClick} disabled>
					Сохранить
				</Button>,
			);

			await user.click(screen.getByRole('button'));

			expect(onClick).not.toHaveBeenCalled();
		});
	});
});
