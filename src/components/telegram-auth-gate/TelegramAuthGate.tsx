'use client';

import {ReactNode} from 'react';
import {Spinner} from '@/components/ui/spinner/Spinner';
import {useTelegramUser} from '@/hooks/useTelegramUser/useTelegramUser';
import {Button} from '../ui';

interface Props {
	children: ReactNode;
	enabled: boolean;
}

export const TelegramAuthGate = ({children, enabled}: Props) => {
	const {isError, isFetching, isPending, refetch} = useTelegramUser(enabled);

	if (!enabled) {
		return children;
	}

	if (isPending) {
		return (
			<main className="telegram-auth-gate" role="status" aria-live="polite">
				<Spinner className="telegram-auth-gate__spinner" />
				<p>Проверяем профиль Telegram...</p>
			</main>
		);
	}

	if (isError) {
		const hasInitData = Boolean(window.Telegram?.WebApp?.initData?.trim());
		const botSlug = process.env.NEXT_PUBLIC_MOCK_BOT_SLUG?.trim();

		return (
			<main className="telegram-auth-gate" role="alert">
				<h1>Не удалось войти</h1>
				<p>
					{hasInitData
						? 'Не удалось подтвердить данные Telegram. Проверьте подключение и повторите попытку.'
						: 'Откройте мини-приложение через Telegram и попробуйте снова.'}
				</p>
				<div className="telegram-auth-gate__actions">
					{!hasInitData && botSlug && (
						<a
							className="button telegram-auth-gate__button telegram-auth-gate__link"
							href={`https://t.me/${encodeURIComponent(botSlug)}`}
						>
							Открыть в Telegram
						</a>
					)}
					<Button
						className="telegram-auth-gate__button"
						type="button"
						disabled={isFetching}
						onClick={() =>
							hasInitData ? void refetch() : window.location.reload()
						}
					>
						{isFetching
							? 'Проверяем...'
							: hasInitData
								? 'Повторить проверку'
								: 'Перезагрузить приложение'}
					</Button>
				</div>
			</main>
		);
	}

	return children;
};
