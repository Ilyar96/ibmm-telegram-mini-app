import {useEffect, useCallback} from 'react';
import {usePathname, useRouter} from 'next/navigation';
import {ROUTER_PATHS} from '@/types/enums';

export const useTelegramSDK = () => {
	const router = useRouter();
	const pathname = usePathname();

	const handleBackButton = useCallback(() => {
		if (window.history.length > 1) {
			router.back();
		} else {
			router.replace(ROUTER_PATHS.HOME);
		}
	}, [router]);

	useEffect(() => {
		const backButton = window.Telegram?.WebApp?.BackButton;
		if (!backButton) return;

		backButton.onClick(handleBackButton);
		return () => {
			backButton.offClick(handleBackButton);
			backButton.hide();
		};
	}, [handleBackButton]);

	useEffect(() => {
		const backButton = window.Telegram?.WebApp?.BackButton;
		if (backButton) {
			const isHome = pathname === ROUTER_PATHS.HOME;
			if (isHome) {
				backButton.hide();
			} else {
				backButton.show();
			}
		}
	}, [pathname]);

	return null;
};
