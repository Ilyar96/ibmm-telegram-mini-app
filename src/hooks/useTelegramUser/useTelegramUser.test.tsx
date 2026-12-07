import {renderHook, waitFor} from '@testing-library/react';
import {authService} from '@/services/auth/auth.service';
import {useTelegramUser} from './useTelegramUser';
import {createQueryWrapper} from '__tests__/utils/queryWrapper';

jest.mock('@/services/auth/auth.service', () => ({
	authService: {getCurrentUser: jest.fn()},
}));

const mockedGetCurrentUser = jest.mocked(authService.getCurrentUser);

describe('useTelegramUser', () => {
	it('does not request the user while the query is disabled', () => {
		const {wrapper} = createQueryWrapper();
		const {result} = renderHook(() => useTelegramUser(false), {wrapper});

		expect(result.current.isPending).toBe(true);
		expect(mockedGetCurrentUser).not.toHaveBeenCalled();
	});

	it('loads the current Telegram user when enabled', async () => {
		const user = {
			id: '42',
			firstName: 'Ada',
			lastName: null,
			username: 'ada',
		};
		mockedGetCurrentUser.mockResolvedValue(user);
		const {wrapper} = createQueryWrapper();
		const {result} = renderHook(() => useTelegramUser(true), {wrapper});

		await waitFor(() => expect(result.current.data).toEqual(user));
		expect(mockedGetCurrentUser).toHaveBeenCalledTimes(1);
	});
});
