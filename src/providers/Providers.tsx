'use client';

import {FC, ReactNode, useSyncExternalStore} from 'react';
import {ToastContainer} from 'react-toastify';
import ErrorBoundary, {PageLoader} from '@/components';
import {TelegramAuthGate} from '@/components/telegram-auth-gate/TelegramAuthGate';
import {useTelegramSDK} from '@/hooks/useTelegramSDK/useTelegramSDK';
import {StoreProvider} from './StoreProvider';
import {QueryProvider} from './QueryProvider';
import {usePathname} from 'next/navigation';
import {ROUTER_PATHS} from '@/types/enums';

interface Props {
	children: ReactNode;
}

const subscribe = () => () => {};

export const Providers: FC<Props> = ({children}) => {
	const pathname = usePathname();
	const isClient = useSyncExternalStore(
		subscribe,
		() => true,
		() => false,
	);
	useTelegramSDK();

	if (
		!isClient &&
		pathname?.replace(/\/+$/, '') !== ROUTER_PATHS.CATALOG &&
		pathname?.replace(/\/+$/, '') !== ROUTER_PATHS.CART
	) {
		return <PageLoader />;
	}

	return (
		<StoreProvider>
			<QueryProvider>
				<TelegramAuthGate enabled={isClient}>
					<ErrorBoundary>{children}</ErrorBoundary>
				</TelegramAuthGate>
				<ToastContainer className="toast" />
			</QueryProvider>
		</StoreProvider>
	);
};
