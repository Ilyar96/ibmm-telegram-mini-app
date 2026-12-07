import {GraphQLClient} from 'graphql-request';
import {getTelegramAuthorizationHeader} from '@/services/auth/telegram-auth-core.js';

const endpoint = process.env.NEXT_PUBLIC_MINERS_API_URL ?? '';

export const graphqlClient = new GraphQLClient(endpoint, {
	headers: {
		'Content-Type': 'application/json',
	},
	requestMiddleware: request => {
		const initData =
			typeof window === 'undefined'
				? undefined
				: window.Telegram?.WebApp?.initData?.trim();
		const mockAuthEnabled =
			process.env.NODE_ENV === 'development' &&
			process.env.NEXT_PUBLIC_MOCK_TELEGRAM_AUTH === 'true';
		const authorization =
			getTelegramAuthorizationHeader(initData) ??
			(mockAuthEnabled ? 'tma local-dev' : undefined);
		if (!authorization) {
			return request;
		}

		const headers = new Headers(request.headers);
		headers.set('Authorization', authorization);
		return {...request, headers};
	},
});
