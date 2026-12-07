import {act, renderHook} from '@testing-library/react';
import {usePathname, useRouter} from 'next/navigation';
import {ROUTER_PATHS} from '@/types/enums';
import {createRouterResult} from '__tests__/factories/router';
import {useTelegramSDK} from './useTelegramSDK';

jest.mock('next/navigation', () => ({
	usePathname: jest.fn(),
	useRouter: jest.fn(),
}));

const mockedUsePathname = jest.mocked(usePathname);
const mockedUseRouter = jest.mocked(useRouter);

describe('useTelegramSDK', () => {
	const originalTelegram = window.Telegram;

	afterEach(() => {
		window.Telegram = originalTelegram;
	});

	it('hides the back button on home and cleans up its click handler', () => {
		const backButton = {
			show: jest.fn(),
			hide: jest.fn(),
			onClick: jest.fn(),
			offClick: jest.fn(),
		};
		window.Telegram = {WebApp: {BackButton: backButton}};
		mockedUsePathname.mockReturnValue(ROUTER_PATHS.HOME);
		mockedUseRouter.mockReturnValue(createRouterResult());
		const {unmount} = renderHook(() => useTelegramSDK());

		Object.defineProperty(window.history, 'length', {
			configurable: true,
			value: 1,
		});
		expect(backButton.hide).toHaveBeenCalledTimes(1);
		expect(backButton.onClick).toHaveBeenCalledTimes(1);
		const handler = backButton.onClick.mock.calls[0][0];
		unmount();

		expect(backButton.offClick).toHaveBeenCalledWith(handler);
		expect(backButton.hide).toHaveBeenCalledTimes(2);
	});

	it('shows the button on other pages and routes back or to home', () => {
		const backButton = {
			show: jest.fn(),
			hide: jest.fn(),
			onClick: jest.fn(),
			offClick: jest.fn(),
		};
		const router = createRouterResult();
		window.Telegram = {WebApp: {BackButton: backButton}};
		mockedUsePathname.mockReturnValue(ROUTER_PATHS.CART);
		mockedUseRouter.mockReturnValue(router);
		renderHook(() => useTelegramSDK());

		Object.defineProperty(window.history, 'length', {
			configurable: true,
			value: 2,
		});
		expect(backButton.show).toHaveBeenCalledTimes(1);
		const handler = backButton.onClick.mock.calls[0][0];

		act(() => {
			window.history.pushState({}, '', '/previous');
			handler();
		});
		expect(router.back).toHaveBeenCalledTimes(1);

		act(() => {
			Object.defineProperty(window.history, 'length', {
				configurable: true,
				value: 1,
			});
			handler();
		});
		expect(router.replace).toHaveBeenCalledWith(ROUTER_PATHS.HOME);
	});

	it('does nothing when Telegram does not provide a back button', () => {
		window.Telegram = undefined;
		mockedUsePathname.mockReturnValue(ROUTER_PATHS.CATALOG);
		mockedUseRouter.mockReturnValue(createRouterResult());

		expect(() => renderHook(() => useTelegramSDK())).not.toThrow();
	});
});
