import type {Metadata} from 'next';
import Script from 'next/script';
import {Providers} from '@/providers/Providers';
import {Header} from '@/components';
import './styles.css';

export const metadata: Metadata = {
	title: 'Криптовалютное веб-приложение',
	robots: {index: false, follow: false},
	icons: {icon: {url: '/favicon.png', type: 'image/png'}},
};

const telegramUserScript = `{
	const webApp = window.Telegram?.WebApp;
	const user = webApp?.initDataUnsafe?.user;

	webApp?.expand();
	webApp?.ready();

	window.user = {
		username: \`\${user?.first_name || ''} \${user?.last_name || ''}\`.trim(),
		photoUrl: user?.photo_url || '',
	};
}`;

export default function RootLayout({children}: {children: React.ReactNode}) {
	return (
		<html lang="ru" data-scroll-behavior="smooth" suppressHydrationWarning>
			<body>
				<Providers>
					<Header />
					{children}
				</Providers>
				<Script
					src="https://telegram.org/js/telegram-web-app.js"
					strategy="beforeInteractive"
				/>
				<Script id="telegram-user" strategy="beforeInteractive">
					{telegramUserScript}
				</Script>
			</body>
		</html>
	);
}
