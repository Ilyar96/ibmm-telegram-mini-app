import {graphqlClient} from '@/api/graphql/client';
import {ME_QUERY} from '@/api/graphql/queries/me';
import {
	authenticateTelegramUser,
	isMockTelegramAuthEnabled as isMockEnabled,
} from './telegram-auth-core.js';

export interface TelegramUser {
	id: string;
	firstName: string;
	lastName: string | null;
	username: string | null;
}

export const isMockTelegramAuthEnabled = isMockEnabled(
	process.env.NODE_ENV,
	process.env.NEXT_PUBLIC_MOCK_TELEGRAM_AUTH,
);

const mockTelegramUser: TelegramUser = {
	id: 'local-dev',
	firstName: 'Локальный пользователь',
	lastName: null,
	username: 'local_dev',
};

export const authService = {
	getCurrentUser(): Promise<TelegramUser> {
		const initData =
			typeof window === 'undefined'
				? undefined
				: window.Telegram?.WebApp?.initData;

		return authenticateTelegramUser({
			initData,
			mockEnabled: isMockTelegramAuthEnabled,
			mockUser: mockTelegramUser,
			requestUser: async () => {
				const result =
					await graphqlClient.request<{me: TelegramUser}>(ME_QUERY);
				return result.me;
			},
		});
	},
};
