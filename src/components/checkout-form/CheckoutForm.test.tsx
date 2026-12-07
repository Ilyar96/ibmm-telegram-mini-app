import {render, screen, waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {CheckoutForm} from './CheckoutForm';
import {useAppDispatch, useAppSelector} from '@/hooks/redux';
import {
	changeCheckoutFormName,
	changeCheckoutFormPhone,
	resetCheckoutForm,
} from '@/store/order/order';
import {
	getCheckoutFormName,
	getCheckoutFormPhone,
} from '@/store/order/selectors';

jest.mock('@/hooks/redux', () => ({
	useAppDispatch: jest.fn(),
	useAppSelector: jest.fn(),
}));

jest.mock('use-mask-input', () => ({
	useHookFormMask: (register: (name: string, options?: object) => object) =>
		(name: string, _mask: string[], options?: object) =>
			register(name, options),
}));

jest.mock('@/components', () => ({
	Modal: ({title, children, onClose}: {
		title: string;
		children: React.ReactNode;
		onClose?: () => void;
	}) => (
		<div role="dialog" aria-label={title}>
			<span>{title}</span>
			{children}
			<button onClick={onClose}>Close modal</button>
		</div>
	),
}));

const mockedUseAppDispatch = jest.mocked(useAppDispatch);
const mockedUseAppSelector = jest.mocked(useAppSelector);

describe('CheckoutForm', () => {
	const dispatch = jest.fn();

	beforeEach(() => {
		jest.clearAllMocks();
		mockedUseAppDispatch.mockReturnValue(dispatch);
		mockedUseAppSelector.mockImplementation(selector => {
			if (selector === getCheckoutFormName) return '';
			if (selector === getCheckoutFormPhone) return '';
			return undefined;
		});
	});

	it('dispatches name and phone changes', async () => {
		const user = userEvent.setup();
		render(<CheckoutForm submitOrder={jest.fn()} />);

		await user.type(screen.getByLabelText('ФИО'), 'Иванов Иван');
		await user.type(screen.getByLabelText('Телефон'), '9001234567');

		expect(dispatch).toHaveBeenCalledWith(changeCheckoutFormName('И'));
		expect(dispatch).toHaveBeenCalledWith(changeCheckoutFormPhone('9'));
	});

	it('submits valid values and resets the form', async () => {
		const user = userEvent.setup();
		const submitOrder = jest.fn().mockResolvedValue(undefined);
		render(<CheckoutForm submitOrder={submitOrder} />);

		await user.type(screen.getByLabelText('ФИО'), 'Иванов Иван');
		await user.type(screen.getByLabelText('Телефон'), '9001234567');

		const form = document.querySelector('#order-form') as HTMLFormElement;
		form.dispatchEvent(new Event('submit', {bubbles: true, cancelable: true}));

		await waitFor(() =>
			expect(submitOrder).toHaveBeenCalledWith({
				name: 'Иванов Иван',
				phone: '9001234567',
			}),
		);
		expect(dispatch).toHaveBeenCalledWith(resetCheckoutForm());
	});

	it('shows validation message for empty fields', async () => {
		const user = userEvent.setup();
		render(<CheckoutForm submitOrder={jest.fn()} />);

		const form = document.querySelector('#order-form') as HTMLFormElement;
		await user.click(document.body);
		form.dispatchEvent(new Event('submit', {bubbles: true, cancelable: true}));

		expect(await screen.findByText('Введите ФИО и номер телефона')).toBeInTheDocument();
	});

	it('shows an error modal when submission fails and closes it', async () => {
		const user = userEvent.setup();
		const submitOrder = jest.fn().mockRejectedValue(new Error('network'));
		const consoleError = jest.spyOn(console, 'error').mockImplementation();
		render(<CheckoutForm submitOrder={submitOrder} />);

		await user.type(screen.getByLabelText('ФИО'), 'Иванов Иван');
		await user.type(screen.getByLabelText('Телефон'), '9001234567');
		(document.querySelector('#order-form') as HTMLFormElement).dispatchEvent(
			new Event('submit', {bubbles: true, cancelable: true}),
		);

		expect(
			await screen.findByRole('dialog', {name: 'Ошибка отправки заказа'}),
		).toBeInTheDocument();
		await user.click(screen.getByRole('button', {name: 'Close modal'}));
		expect(
			screen.queryByRole('dialog', {name: 'Ошибка отправки заказа'}),
		).not.toBeInTheDocument();
		consoleError.mockRestore();
	});
});