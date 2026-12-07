import type {CodegenConfig} from '@graphql-codegen/cli';
import {loadEnvConfig} from '@next/env';

loadEnvConfig(process.cwd());

const config: CodegenConfig = {
	schema: process.env.NEXT_PUBLIC_MINERS_API_URL,
	documents: ['src/api/graphql/**/*.ts'],
	generates: {
		'src/types/generated/graphql.ts': {
			plugins: ['typescript-operations'],
		},
	},
};
export default config;
