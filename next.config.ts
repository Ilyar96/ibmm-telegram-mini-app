import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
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
