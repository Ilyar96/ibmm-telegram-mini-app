import {act, cleanup, render, screen} from '@testing-library/react';
import {useRouter} from 'next/navigation';
import {OrderInfo} from './OrderInfo';
import {ROUTER_PATHS} from '@/types/enums';
import {createRouterResult} from '__tests__/factories/router';

jest.mock('next/navigation', () => ({
	useRouter: jest.fn(),
}));

const mockedUseRouter = jest.mocked(useRouter);

describe('OrderInfo', () => {
	const replace = jest.fn();

	beforeEach(() => {
		jest.useFakeTimers();
		mockedUseRouter.mockReturnValue(createRouterResult({replace}));
	});

	afterEach(() => {
		cleanup();
		jest.useRealTimers();
		replace.mockClear();
	});

	it('shows confirmation and the initial countdown', () => {
		render(<OrderInfo />);

		expect(screen.getByText('Заказ успешно оформлен')).toBeInTheDocument();
		expect(screen.getByText(/через 5 секунд/)).toBeInTheDocument();
		expect(screen.getByRole('link', {name: 'главную страницу'})).toHaveAttribute(
			'href',
			ROUTER_PATHS.HOME,
		);
	});

	it('updates the countdown and redirects home when it ends', () => {
		render(<OrderInfo />);

		act(() => {
			jest.advanceTimersByTime(1000);
		});
		expect(screen.getByText(/через 4 секунды/)).toBeInTheDocument();
		expect(replace).not.toHaveBeenCalled();

		for (let second = 0; second < 4; second += 1) {
			act(() => {
				jest.advanceTimersByTime(1000);
			});
		}

		expect(replace).toHaveBeenCalledWith(ROUTER_PATHS.HOME);
	});
});
