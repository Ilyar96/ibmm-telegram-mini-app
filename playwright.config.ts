import process from 'node:process';
import {defineConfig, devices} from '@playwright/test';

const baseURL = 'http://127.0.0.1:3100';

export default defineConfig({
	testDir: './e2e',
	fullyParallel: true,
	forbidOnly: Boolean(process.env.CI),
	retries: process.env.CI ? 2 : 0,
	workers: process.env.CI ? 1 : undefined,
	reporter: process.env.CI ? 'github' : 'list',
	use: {
		baseURL,
		trace: 'on-first-retry',
	},
	projects: [{name: 'chromium', use: {...devices['Desktop Chrome']}}],
	webServer: {
		command: 'next dev --hostname 127.0.0.1 --port 3100',
		url: baseURL,
		reuseExistingServer: false,
		timeout: 120_000,
		env: {
			NEXT_E2E: 'true',
			NEXT_PUBLIC_MOCK_TELEGRAM_AUTH: 'false',
			NEXT_PUBLIC_MINERS_API_URL: 'http://127.0.0.1:3101/graphql',
		},
	},
});
