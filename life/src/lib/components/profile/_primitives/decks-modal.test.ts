import { describe, expect, it } from 'vitest';

const sources = import.meta.glob('../**/*.{svelte,ts}', {
	query: '?raw',
	import: 'default',
	eager: true
}) as Record<string, string>;

describe('DecksModalState', () => {
	it('is asked by everything that opens one whether the profile lets it', () => {
		const openers = Object.entries(sources).filter(
			([path, code]) => !path.endsWith('.test.ts') && code.includes('modal.open(')
		);
		expect(openers.length).toBeGreaterThan(3);
		const unasked = openers.filter(([, code]) => !code.includes('modal.available'));
		expect(unasked.map(([path]) => path)).toEqual([]);
	});
});
