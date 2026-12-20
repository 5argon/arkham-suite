import { defineConfig } from 'vitest/config';

export default defineConfig({
	test: {
		globals: true,
		environment: 'node',
		include: ['tests/**/*.test.ts'],
		testTimeout: 15000
	},
	// `.js` imports in the source mean the `.ts` files.
	resolve: {
		extensions: ['.ts', '.js', '.json']
	}
});
