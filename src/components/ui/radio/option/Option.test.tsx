import {render, screen} from '@testing-library/react';
import {Option} from './Option';
import userEvent from '@testing-library/user-event';

describe('Option', () => {
	let onChange: jest.Mock<void, [string]>;

	beforeEach(() => {
		onChange = jest.fn();
	});

	describe('Рендеринг', () => {
		it('отображает переданный title', () => {
			render(
				<Option
					value="option-1"
					title="Первый вариант"
					selected="option-1"
					groupName="test"
				/>,
			);
			const label = screen.getByTestId('label');

			expect(label).toHaveTextContent('Первый вариант');
		});

		it('отображает input с типом radio', () => {
			render(
				<Option
					value="option-1"
					title="Первый вариант"
					selected="option-1"
					groupName="test"
				/>,
			);
			const input = screen.getByTestId('input');

			expect(input).toHaveAttribute('type', 'radio');
		});

		it('передаёт name в input', () => {
			render(
				<Option
					value="option-1"
					title="Первый вариант"
					selected="option-1"
					groupName="test"
				/>,
			);
			const input = screen.getByTestId('input');

			expect(input).toHaveAttribute('name', 'test');
		});

		it('передаёт value в input', () => {
			render(
				<Option
					value="option-1"
					title="Первый вариант"
					selected="option-1"
					groupName="test"
				/>,
			);
			const input: HTMLInputElement = screen.getByTestId('input');

			expect(input.value).toBe('option-1');
		});

		it('отмечает input при совпадении value и selected', () => {
			render(
				<Option
					value="option-1"
					title="Первый вариант"
					selected="option-1"
					groupName="test"
				/>,
			);
			const input = screen.getByTestId('input');

			expect(input).toBeChecked();
		});

		it('не отмечает input при несовпадении value и selected', () => {
			render(
				<Option
					value="option-1"
					title="Первый вариант"
					selected="option-2"
					groupName="test"
				/>,
			);
			const input = screen.getByTestId('input');

			expect(input).not.toBeChecked();
		});

		it('связывает label с input через htmlFor и id', () => {
			render(
				<Option
					value="option-1"
					title="Первый вариант"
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

		it('добавляет tabindex="0" для контейнера', () => {
			render(
				<Option
					value="option-1"
					title="Первый вариант"
					selected="option-2"
					groupName="test"
				/>,
			);

			const wrapper = screen.getByTestId('wrapper');

			expect(wrapper).toHaveAttribute('tabIndex', '0');
		});

		it('добавляет tabindex="-1" для input', () => {
			render(
				<Option
					value="option-1"
					title="Первый вариант"
					selected="option-2"
					groupName="test"
				/>,
			);

			const input = screen.getByTestId('input');

			expect(input).toHaveAttribute('tabIndex', '-1');
		});

		it('устанавливает data-checked в зависимости от selected', () => {
			render(
				<Option
					value="option-1"
					title="Первый вариант"
					selected="option-1"
					groupName="test"
				/>,
			);

			const wrapper = screen.getByTestId('wrapper');

			expect(wrapper).toHaveAttribute('data-checked', 'true');
		});
	});

	describe('Обработка событий', () => {
		let user: ReturnType<typeof userEvent.setup>;

		beforeEach(() => {
			user = userEvent.setup();
		});

		it('вызывает onChange с value при выборе input', async () => {
			render(
				<Option
					value="option-1"
					title="Первый вариант"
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

		it('вызывает onChange с value при клике на label', async () => {
			render(
				<Option
					value="option-1"
					title="Первый вариант"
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

		it('вызывает onChange с value при нажатии Enter на контейнере', async () => {
			render(
				<Option
					value="option-1"
					title="Первый вариант"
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

		it('не вызывает onChange при нажатии другой клавиши', async () => {
			render(
				<Option
					value="option-1"
					title="Первый вариант"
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

		it('не вызывает ошибку, если onChange не передан', async () => {
			render(
				<Option
					value="option-1"
					title="Первый вариант"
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
