import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
	distDir: process.env.NEXT_E2E === 'true' ? '.next-e2e' : '.next',
	output: 'standalone',
	trailingSlash: true,
	compiler: {
		reactRemoveProperties: {properties: ['^data-testid$']},
	},
	// App Router files use *.app.tsx; src/pages contains UI components only.
	pageExtensions: ['app.tsx'],
	turbopack: {
		rules: {
			'*.svg': {
				loaders: [
					{
						loader: '@svgr/webpack',
						options: {
							exportType: 'default',
							ref: true,
							svgo: false,
							titleProp: true,
						},
					},
				],
				as: '*.js',
			},
		},
	},
};

export default nextConfig;
