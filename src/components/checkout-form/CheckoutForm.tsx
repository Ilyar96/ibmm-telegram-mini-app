'use client';

import {ChangeEvent, FC, useState} from 'react';
import {SubmitHandler, useForm} from 'react-hook-form';
import {useHookFormMask} from 'use-mask-input';
import cn from 'classnames';
import {Modal} from '@/components';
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
import {FormInput} from '@/types/checkout';
import {Input} from '@components/ui';

interface CheckoutFormProps {
	submitOrder: (values: FormInput) => Promise<unknown>;
}

export const CheckoutForm: FC<CheckoutFormProps> = ({submitOrder}) => {
	const [isOrderFailed, setIsOrderFailed] = useState(false);
	const name = useAppSelector(getCheckoutFormName);
	const phone = useAppSelector(getCheckoutFormPhone);
	const {
		register,
		handleSubmit,
		reset,
		formState: {errors, isValid},
	} = useForm<FormInput>({
		defaultValues: {
			name,
			phone,
		},
		mode: 'onSubmit',
	});
	const registerWithMask = useHookFormMask(register);
	const dispatch = useAppDispatch();

	const onSubmit: SubmitHandler<FormInput> = async ({name, phone}) => {
		try {
			await submitOrder({name, phone});
			reset({name: '', phone: ''});
			dispatch(resetCheckoutForm());
		} catch (error) {
			console.error('Ошибка при отправке заказа:', error);
			setIsOrderFailed(true);
		}
	};

	const getFormErrorMessage = () => {
		if (errors.name && errors.phone) {
			return 'Введите ФИО и номер телефона';
		} else if (errors.name) {
			return 'Введите ФИО';
		} else if (errors.phone) {
			return 'Введите номер телефона';
		}
	};

	const isFullPhoneNumber = (phone: string) => {
		if (isNaN(Number(phone[phone.length - 1]))) {
			return false;
		}
		return true;
	};

	const onChangeName = (e: ChangeEvent<HTMLInputElement>) => {
		dispatch(changeCheckoutFormName(e.target.value));
	};

	const onChangePhone = (e: ChangeEvent<HTMLInputElement>) => {
		dispatch(changeCheckoutFormPhone(e.target.value));
	};

	const nameField = register('name', {
		required: {value: true, message: 'Введите ФИО'},
	});
	const phoneField = registerWithMask('phone', ['+7 (999) 999-99-99'], {
		validate: isFullPhoneNumber,
	});

	return (
		<>
			<form
				id="order-form"
				className="order-form"
				onSubmit={handleSubmit(onSubmit)}
			>
				<div className="order-form__title">Контактные данные</div>
				<div className="order-form__fields-wrapper">
					<Input
						className={cn('order-form__field', {error: errors.name})}
						placeholder="Фамилия Имя Отчество"
						label={{text: 'ФИО', id: 'order-name', offset: 80}}
						{...nameField}
						onChange={e => {
							nameField.onChange(e);
							onChangeName(e);
						}}
					/>
					<Input
						className={cn('order-form__field', {error: errors.phone})}
						placeholder="Телефон"
						label={{text: 'Телефон', id: 'order-phone', offset: 80}}
						{...phoneField}
						onChange={e => {
							phoneField.onChange(e);
							onChangePhone(e);
						}}
						inputMode="numeric"
					/>
				</div>
				{!isValid && (
					<div className="order-form__error-message">
						{getFormErrorMessage()}
					</div>
				)}
			</form>
			{isOrderFailed && (
				<Modal
					title="Ошибка отправки заказа"
					onClose={() => setIsOrderFailed(false)}
				>
					<div className="modal__text">
						Не удалось отправить заказ. Попробуйте еще раз.
					</div>
				</Modal>
			)}
		</>
	);
};
