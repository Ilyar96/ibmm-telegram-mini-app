import {graphqlClient} from '@/api/graphql/client';
import {authService} from './auth.service';
import type {TelegramUser} from './auth.service';
import {
	authenticateTelegramUser,
	getTelegramAuthorizationHeader,
	isMockTelegramAuthEnabled,
} from './telegram-auth-core.js';

jest.mock('@/api/graphql/client', () => ({
	graphqlClient: {request: jest.fn()},
}));

const request = jest.mocked(graphqlClient.request);

describe('Telegram authentication helpers', () => {
	it('formats non-empty initData as a Telegram authorization header', () => {
		expect(getTelegramAuthorizationHeader('  query_id=123  ')).toBe(
			'tma query_id=123',
		);
		expect(getTelegramAuthorizationHeader('  ')).toBeUndefined();
		expect(getTelegramAuthorizationHeader(undefined)).toBeUndefined();
	});

	it('enables mock authentication only for the development environment and explicit flag', () => {
		expect(isMockTelegramAuthEnabled('development', 'true')).toBe(true);
		expect(isMockTelegramAuthEnabled('test', 'true')).toBe(false);
		expect(isMockTelegramAuthEnabled('development', 'false')).toBe(false);
	});

	it('returns the mock user without requesting one when mock mode is enabled', async () => {
		const mockUser: TelegramUser = {
			id: 'local',
			firstName: 'Local',
			lastName: null,
			username: null,
		};
		const requestUser = jest.fn();

		await expect(
			authenticateTelegramUser({
				initData: undefined,
				mockEnabled: true,
				mockUser,
				requestUser,
			}),
		).resolves.toBe(mockUser);
		expect(requestUser).not.toHaveBeenCalled();
	});

	it('rejects missing initData and malformed users', async () => {
		const options = {
			mockEnabled: false,
			mockUser: {
				id: 'local',
				firstName: 'Local',
				lastName: null,
				username: null,
			},
			requestUser: jest.fn(),
		};

		await expect(
			authenticateTelegramUser({...options, initData: undefined}),
		).rejects.toThrow('Telegram initData is unavailable');
		await expect(
			authenticateTelegramUser({
				...options,
				initData: 'auth-data',
				requestUser: async () => ({id: '', firstName: 'Ada'}),
			}),
		).rejects.toThrow('Telegram authentication returned an invalid user');
	});

	it('returns a valid authenticated user', async () => {
		const user: TelegramUser = {
			id: '42',
			firstName: 'Ada',
			lastName: null,
			username: 'ada',
		};

		await expect(
			authenticateTelegramUser({
				initData: 'auth-data',
				mockEnabled: false,
				mockUser: user,
				requestUser: async () => user,
			}),
		).resolves.toEqual(user);
	});
});

describe('authService', () => {
	it('requests the current user when Telegram initData is available', async () => {
		const user: TelegramUser = {
			id: '42',
			firstName: 'Ada',
			lastName: null,
			username: 'ada',
		};
		request.mockResolvedValueOnce({me: user});
		Object.defineProperty(window, 'Telegram', {
			configurable: true,
			value: {WebApp: {initData: 'auth-data'}},
		});

		await expect(authService.getCurrentUser()).resolves.toEqual(user);
		expect(request).toHaveBeenCalledWith(expect.anything());
	});

	it('rejects when Telegram initData is unavailable', async () => {
		Object.defineProperty(window, 'Telegram', {
			configurable: true,
			value: {WebApp: {initData: ''}},
		});

		await expect(authService.getCurrentUser()).rejects.toThrow(
			'Telegram initData is unavailable',
		);
		expect(request).not.toHaveBeenCalled();
	});
});
