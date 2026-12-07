import type {useTelegramUser} from '@/hooks/useTelegramUser/useTelegramUser';
import type {TelegramUser} from '@/services/auth/auth.service';
import {createQueryResult, type QueryOverrides} from './query';

const defaultTelegramUser: TelegramUser = {
	id: '1',
	firstName: 'Иван',
	lastName: 'Иванов',
	username: 'ivan',
};

export const createTelegramUserResult = (
	overrides: QueryOverrides<TelegramUser> = {},
): ReturnType<typeof useTelegramUser> =>
	createQueryResult({
		...overrides,
		data:
			'data' in overrides
				? overrides.data
				: overrides.isLoading || overrides.isError
					? undefined
					: defaultTelegramUser,
	});
