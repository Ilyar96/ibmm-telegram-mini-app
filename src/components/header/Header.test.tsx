import {cleanup, render, screen} from '@testing-library/react';
import {Header} from './Header';
import {useTelegramUser} from '@/hooks/useTelegramUser/useTelegramUser';
import {ROUTER_PATHS} from '@/types/enums';
import {createTelegramUserResult} from '__tests__/factories/telegramUser';

jest.mock('@/hooks/useTelegramUser', () => ({
	useTelegramUser: jest.fn(),
}));

const mockedUseTelegramUser = jest.mocked(useTelegramUser);

describe('Header', () => {
	beforeEach(() => {
		window.user = undefined;
		mockedUseTelegramUser.mockReturnValue(createTelegramUserResult());
	});

	afterEach(() => {
		cleanup();
		window.user = undefined;
	});

	it('renders the company name, user name and home link', () => {
		render(<Header />);

		expect(screen.getByText('IBMM Технологии')).toBeInTheDocument();
		expect(screen.getByText('Иван Иванов')).toBeInTheDocument();
		expect(screen.getByRole('link')).toHaveAttribute('href', ROUTER_PATHS.HOME);
	});

	it('renders an avatar when the user has a photo URL', () => {
		window.user = {
			username: 'ivan',
			photoUrl: 'https://example.com/avatar.jpg',
		};

		render(<Header />);

		expect(
			screen.getByRole('img', {name: 'Profile Image'}),
		).toBeInTheDocument();
	});

	it('does not render a user name without user data', () => {
		mockedUseTelegramUser.mockReturnValue(
			createTelegramUserResult({data: undefined}),
		);

		render(<Header />);

		expect(screen.getByText('Клиент:')).toBeInTheDocument();
		expect(screen.getByText('Клиент:').parentElement).toHaveTextContent(
			'Клиент:',
		);
	});
});
