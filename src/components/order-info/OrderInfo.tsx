'use client';

import {FC, useEffect, useState} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {ROUTER_PATHS} from '@/types/enums';
import {declOfNum} from '@/utils/declOfNum';
import SuccessSvg from '@assets/success.svg';

export const OrderInfo: FC = () => {
	const [time, setTime] = useState(5);
	const router = useRouter();

	useEffect(() => {
		if (time === 0) {
			router.replace(ROUTER_PATHS.HOME);
			return;
		}

		const timer = setTimeout(function () {
			setTime(prev => prev - 1);
		}, 1000);

		return () => clearTimeout(timer);
	}, [time, router]);

	return (
		<div className="order-info">
			<div className="order-info__head">
				<SuccessSvg width={30} height={30} className="order-info__icon" />
				<div className="order-info__text">Заказ успешно оформлен</div>
			</div>

			<div className="order-info__info">
				Вы будете перенаправлены на{' '}
				<Link href={ROUTER_PATHS.HOME} replace>
					главную страницу
				</Link>{' '}
				через {time} {declOfNum(time, ['секунду', 'секунды', 'секунд'])}
			</div>
		</div>
	);
};
