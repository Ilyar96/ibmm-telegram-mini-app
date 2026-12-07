import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {useTelegramUser} from '@/hooks/useTelegramUser/useTelegramUser';
import {createTelegramUserResult} from '__tests__/factories/telegramUser';
import {TelegramAuthGate} from './TelegramAuthGate';

jest.mock('@/hooks/useTelegramUser', () => ({
	useTelegramUser: jest.fn(),
}));

const mockedUseTelegramUser = jest.mocked(useTelegramUser);

describe('TelegramAuthGate', () => {
	const originalTelegram = window.Telegram;
	const originalBotSlug = process.env.NEXT_PUBLIC_MOCK_BOT_SLUG;

	beforeEach(() => {
		window.Telegram = undefined;
		delete process.env.NEXT_PUBLIC_MOCK_BOT_SLUG;
		mockedUseTelegramUser.mockReturnValue(createTelegramUserResult());
	});

	afterEach(() => {
		window.Telegram = originalTelegram;
		if (originalBotSlug === undefined) {
			delete process.env.NEXT_PUBLIC_MOCK_BOT_SLUG;
		} else {
			process.env.NEXT_PUBLIC_MOCK_BOT_SLUG = originalBotSlug;
		}
	});

	it('renders children when disabled even if the query is pending', () => {
		mockedUseTelegramUser.mockReturnValue(
			createTelegramUserResult({data: undefined}),
		);

		render(
			<TelegramAuthGate enabled={false}>Protected content</TelegramAuthGate>,
		);

		expect(mockedUseTelegramUser).toHaveBeenCalledWith(false);
		expect(screen.getByText('Protected content')).toBeInTheDocument();
		expect(screen.queryByRole('status')).not.toBeInTheDocument();
	});

	it('renders children after successful authentication', () => {
		render(<TelegramAuthGate enabled>Protected content</TelegramAuthGate>);

		expect(mockedUseTelegramUser).toHaveBeenCalledWith(true);
		expect(screen.getByText('Protected content')).toBeInTheDocument();
	});

	it('shows a loading status while authentication is pending', () => {
		mockedUseTelegramUser.mockReturnValue(
			createTelegramUserResult({isLoading: true}),
		);

		render(<TelegramAuthGate enabled>Protected content</TelegramAuthGate>);

		expect(screen.getByRole('status')).toHaveTextContent(
			'Проверяем профиль Telegram...',
		);
		expect(screen.queryByText('Protected content')).not.toBeInTheDocument();
	});

	it('retries authentication after an error with Telegram init data', async () => {
		const user = userEvent.setup();
		const refetch = jest.fn();
		window.Telegram = {WebApp: {initData: 'signed-data'}};
		process.env.NEXT_PUBLIC_MOCK_BOT_SLUG = 'testbot';
		mockedUseTelegramUser.mockReturnValue({
			...createTelegramUserResult({isError: true}),
			refetch,
		});

		render(<TelegramAuthGate enabled>Protected content</TelegramAuthGate>);

		expect(screen.getByRole('alert')).toHaveTextContent(
			'Не удалось подтвердить данные Telegram',
		);
		expect(screen.queryByText('Protected content')).not.toBeInTheDocument();
		expect(screen.queryByRole('link')).not.toBeInTheDocument();
		await user.click(screen.getByRole('button', {name: 'Повторить проверку'}));
		expect(refetch).toHaveBeenCalledTimes(1);
	});

	it('disables retry while an error is being rechecked', () => {
		window.Telegram = {WebApp: {initData: 'signed-data'}};
		mockedUseTelegramUser.mockReturnValue(
			createTelegramUserResult({
				isError: true,
				isLoading: true,
			}),
		);

		render(<TelegramAuthGate enabled>Protected content</TelegramAuthGate>);

		expect(screen.getByRole('button', {name: 'Проверяем...'})).toBeDisabled();
	});

	it('shows a Telegram link and reload action when init data is blank', () => {
		window.Telegram = {WebApp: {initData: '  '}};
		process.env.NEXT_PUBLIC_MOCK_BOT_SLUG = ' test bot ';
		mockedUseTelegramUser.mockReturnValue(
			createTelegramUserResult({isError: true}),
		);

		render(<TelegramAuthGate enabled>Protected content</TelegramAuthGate>);

		expect(screen.getByRole('alert')).toHaveTextContent(
			'Откройте мини-приложение через Telegram',
		);
		expect(
			screen.getByRole('link', {name: 'Открыть в Telegram'}),
		).toHaveAttribute('href', 'https://t.me/test%20bot');
		expect(
			screen.getByRole('button', {name: 'Перезагрузить приложение'}),
		).toBeEnabled();
	});

	it('hides the Telegram link when no bot slug is configured', () => {
		process.env.NEXT_PUBLIC_MOCK_BOT_SLUG = '  ';
		mockedUseTelegramUser.mockReturnValue(
			createTelegramUserResult({isError: true}),
		);

		render(<TelegramAuthGate enabled>Protected content</TelegramAuthGate>);

		expect(screen.queryByRole('link')).not.toBeInTheDocument();
		expect(
			screen.getByRole('button', {name: 'Перезагрузить приложение'}),
		).toBeEnabled();
	});
});
